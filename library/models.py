from django.db import models
from django.utils import timezone
from datetime import timedelta


# ─────────────────────────────────────────────
#  BOOK — Naglalaman ng impormasyon ng libro
# ─────────────────────────────────────────────
class Book(models.Model):
    title        = models.CharField(max_length=200)
    author       = models.CharField(max_length=200)
    category     = models.CharField(max_length=100)
    is_available = models.BooleanField(default=True)  # True = pwedeng i-borrow

    def __str__(self):
        return self.title


# ─────────────────────────────────────────────
#  MEMBER — Naglalaman ng impormasyon ng miyembro
# ─────────────────────────────────────────────
class Member(models.Model):
    name    = models.CharField(max_length=200)
    email   = models.EmailField(unique=True)   # Hindi pwedeng mag-duplicate
    contact = models.CharField(max_length=20)

    def __str__(self):
        return self.name


# ─────────────────────────────────────────────
#  BORROW TRANSACTION — Records ng bawat borrow/return
#
#  Relationships:
#    Isang Member → Maraming Transactions
#    Isang Book   → Maraming Transactions (over time)
# ─────────────────────────────────────────────
class BorrowTransaction(models.Model):
    member      = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='transactions')
    book        = models.ForeignKey(Book,   on_delete=models.CASCADE, related_name='transactions')
    borrow_date = models.DateField(auto_now_add=True)       # Auto-set sa today
    due_date    = models.DateField()                        # 7 days mula ngayon
    returned    = models.BooleanField(default=False)        # False = hindi pa nire-return
    return_date = models.DateField(null=True, blank=True)   # Filled kapag na-return na

    def save(self, *args, **kwargs):
        # Auto-set due_date sa 7 days mula ngayon kung wala pang value
        if not self.pk and not self.due_date:
            self.due_date = timezone.now().date() + timedelta(days=7)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.member.name} borrowed '{self.book.title}'"
# Create your models here.
