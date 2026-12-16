from fastapi import APIRouter
from fastapi.responses import JSONResponse
from services import user_service, student_service, course_service, enrollment_service

router = APIRouter()

@router.get("/users", tags=["users"])
async def get_users():
    users = await user_service.get_all_users()
    return JSONResponse(content=users)

@router.post("/users", tags=["users"])
async def create_user(user_data: dict):
    user = await user_service.create_user(user_data)
    return JSONResponse(content=user)

@router.get("/students", tags=["students"])
async def get_students():
    students = await student_service.get_all_students()
    return JSONResponse(content=students)

@router.post("/students", tags=["students"])
async def create_student(student_data: dict):
    student = await student_service.create_student(student_data)
    return JSONResponse(content=student)

@router.get("/courses", tags=["courses"])
async def get_courses():
    courses = await course_service.get_all_courses()
    return JSONResponse(content=courses)

@router.post("/courses", tags=["courses"])
async def create_course(course_data: dict):
    course = await course_service.create_course(course_data)
    return JSONResponse(content=course)

@router.get("/enrollments", tags=["enrollments"])
async def get_enrollments():
    enrollments = await enrollment_service.get_all_enrollments()
    return JSONResponse(content=enrollments)

@router.post("/enrollments", tags=["enrollments"])
async def create_enrollment(enrollment_data: dict):
    enrollment = await enrollment_service.create_enrollment(enrollment_data)
    return JSONResponse(content=enrollment)