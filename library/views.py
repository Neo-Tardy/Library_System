from django.shortcuts import render
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from datetime import timedelta

from .models import Book, Member, BorrowTransaction
from .serializers import BookSerializer, MemberSerializer, BorrowTransactionSerializer


# ─────────────────────────────────────────────
#  BOOK VIEWSET
#  GET    /api/books/        → list lahat ng libro
#  POST   /api/books/        → mag-add ng libro
#  GET    /api/books/{id}/   → makita ang isang libro
#  PUT    /api/books/{id}/   → i-update ang libro
#  DELETE /api/books/{id}/   → i-delete ang libro
# ─────────────────────────────────────────────
class BookViewSet(viewsets.ModelViewSet):
    queryset         = Book.objects.all().order_by('id')
    serializer_class = BookSerializer


# ─────────────────────────────────────────────
#  MEMBER VIEWSET
#  Same CRUD endpoints para sa members
# ─────────────────────────────────────────────
class MemberViewSet(viewsets.ModelViewSet):
    queryset         = Member.objects.all().order_by('id')
    serializer_class = MemberSerializer


# ─────────────────────────────────────────────
#  BORROW TRANSACTION VIEWSET
#  Standard CRUD + custom borrow at return actions
# ─────────────────────────────────────────────
class BorrowTransactionViewSet(viewsets.ModelViewSet):
    queryset         = BorrowTransaction.objects.all().order_by('-borrow_date')
    serializer_class = BorrowTransactionSerializer

    # ── BORROW A BOOK ────────────────────────
    # POST /api/transactions/borrow/
    # Body: { "member": 1, "book": 2 }
    @action(detail=False, methods=['post'], url_path='borrow')
    def borrow_book(self, request):
        member_id = request.data.get('member')
        book_id   = request.data.get('book')

        # Kailangan ng both member at book IDs
        if not member_id or not book_id:
            return Response(
                {'error': 'Both member and book fields are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check kung mayroon yung book
        try:
            book = Book.objects.get(id=book_id)
        except Book.DoesNotExist:
            return Response({'error': f'Book with ID {book_id} does not exist.'}, status=404)

        # Check kung available pa ang libro
        if not book.is_available:
            return Response({'error': f'"{book.title}" is currently not available.'}, status=400)

        # Check kung mayroon yung member
        try:
            member = Member.objects.get(id=member_id)
        except Member.DoesNotExist:
            return Response({'error': f'Member with ID {member_id} does not exist.'}, status=404)

        # Gumawa ng transaction record
        transaction = BorrowTransaction.objects.create(
            member   = member,
            book     = book,
            due_date = timezone.now().date() + timedelta(days=7)
        )

        # I-mark ang libro bilang unavailable
        book.is_available = False
        book.save()

        return Response(BorrowTransactionSerializer(transaction).data, status=201)


    # ── RETURN A BOOK ────────────────────────
    # POST /api/transactions/{id}/return_book/
    @action(detail=True, methods=['post'], url_path='return_book')
    def return_book(self, request, pk=None):

        # Hanapin ang transaction
        try:
            transaction = BorrowTransaction.objects.get(id=pk)
        except BorrowTransaction.DoesNotExist:
            return Response({'error': f'Transaction with ID {pk} does not exist.'}, status=404)

        # Check kung naibalik na
        if transaction.returned:
            return Response({'error': 'This book has already been returned.'}, status=400)

        # I-mark bilang returned
        transaction.returned    = True
        transaction.return_date = timezone.now().date()
        transaction.save()

        # I-mark ulit ang libro bilang available
        transaction.book.is_available = True
        transaction.book.save()

        return Response(BorrowTransactionSerializer(transaction).data, status=200)

# Create your views here.
