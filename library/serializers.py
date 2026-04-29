from rest_framework import serializers
from .models import Book, Member, BorrowTransaction


# Book Model → JSON
class BookSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Book
        fields = ['id', 'title', 'author', 'category', 'is_available']


# Member Model → JSON
class MemberSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Member
        fields = ['id', 'name', 'email', 'contact']


# BorrowTransaction Model → JSON
# Kasama ang member_name at book_title para madaling makita sa frontend
class BorrowTransactionSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.name', read_only=True)
    book_title  = serializers.CharField(source='book.title',  read_only=True)

    class Meta:
        model  = BorrowTransaction
        fields = [
            'id', 'member', 'member_name',
            'book', 'book_title',
            'borrow_date', 'due_date',
            'returned', 'return_date',
        ]