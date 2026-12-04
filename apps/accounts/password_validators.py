from django.core.exceptions import ValidationError
from django.utils.translation import gettext as _


class UppercaseCharacterValidator:
    def validate(self, password, user=None):
        if not any(character.isupper() for character in password):
            raise ValidationError(
                _("Parolda kamida bitta katta harf (A–Z) bo‘lishi kerak."),
                code="password_no_uppercase",
            )

    def get_help_text(self):
        return _("Parolda kamida bitta katta harf bo‘lishi kerak.")


class SymbolCharacterValidator:
    def validate(self, password, user=None):
        if not any(not character.isalnum() and not character.isspace() for character in password):
            raise ValidationError(
                _("Parolda kamida bitta maxsus belgi (!, @, #, $ va boshqalar) bo‘lishi kerak."),
                code="password_no_symbol",
            )

    def get_help_text(self):
        return _("Parolda kamida bitta maxsus belgi bo‘lishi kerak.")
