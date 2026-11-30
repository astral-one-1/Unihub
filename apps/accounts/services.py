from apps.tutors.models import TutorProfile, TutorGroup
from apps.students.models import StudentProfile

def user_managed_group_ids(user):
    if user.is_superuser or user.role == "admin":
        return None
    if user.role != "tutor":
        return []
    try:
        return list(TutorGroup.objects.filter(tutor=user.tutor_profile).values_list("group_id",flat=True))
    except TutorProfile.DoesNotExist:
        return []

def can_manage_student(user, student):
    if user.is_superuser or user.role == "admin":
        return True
    return user_managed_group_ids(user) is not None and student.group_id in user_managed_group_ids(user)
