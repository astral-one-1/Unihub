from django.contrib.auth.decorators import login_required
from django.http import HttpResponse, HttpResponseForbidden
from openpyxl import Workbook
from apps.students.models import StudentProfile
from apps.accounts.services import user_managed_group_ids

@login_required
def students_excel(request):
    if request.user.role not in ("admin","tutor") and not request.user.is_superuser:
        return HttpResponseForbidden("Ruxsat yo'q")
    qs=StudentProfile.objects.select_related("user","group","group__direction")
    group_ids=user_managed_group_ids(request.user)
    if group_ids is not None: qs=qs.filter(group_id__in=group_ids)
    wb=Workbook(); ws=wb.active; ws.title="Talabalar"
    ws.append(["F.I.Sh","Login","Talaba ID","Guruh","Yo'nalish","Telefon","Email","Kurs","GPA"])
    for s in qs:
        ws.append([s.user.full_name,s.user.username,s.student_number,s.group.name,
                   s.group.direction.name,s.user.phone,s.user.email,s.course,
                   float(s.gpa) if s.gpa is not None else ""])
    response=HttpResponse(content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    response["Content-Disposition"]='attachment; filename="unihub_students.xlsx"'
    wb.save(response); return response
