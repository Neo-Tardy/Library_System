from django.contrib import admin
from django.contrib import admin
from .models import Book, Member, BorrowTransaction


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display  = ['id', 'title', 'author', 'category', 'is_available']
    list_filter   = ['is_available', 'category']
    search_fields = ['title', 'author']


@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display  = ['id', 'name', 'email', 'contact']
    search_fields = ['name', 'email']


@admin.register(BorrowTransaction)
class BorrowTransactionAdmin(admin.ModelAdmin):
    list_display  = ['id', 'member', 'book', 'borrow_date', 'due_date', 'returned', 'return_date']
    list_filter   = ['returned']
    search_fields = ['member__name', 'book__title']
# Register your models here.
