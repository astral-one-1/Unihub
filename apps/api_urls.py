from rest_framework.routers import DefaultRouter
from .api import *
router=DefaultRouter()
routes=[
("faculties",FacultyViewSet),("departments",DepartmentViewSet),("directions",DirectionViewSet),
("groups",StudentGroupViewSet),("students",StudentProfileViewSet),("tutors",TutorProfileViewSet),
("tutor-groups",TutorGroupViewSet),("surveys",SurveyViewSet),("questions",QuestionViewSet),
("submissions",SubmissionViewSet),("answers",AnswerViewSet),("applications",ApplicationViewSet),
("startups",StartupProjectViewSet),("posts",SocialPostViewSet),("comments",PostCommentViewSet),
("notifications",NotificationViewSet),("activity",ActivityLogViewSet),
("conversations",ConversationViewSet),("messages",MessageViewSet)]
for prefix, viewset in routes: router.register(prefix,viewset,basename=prefix)
