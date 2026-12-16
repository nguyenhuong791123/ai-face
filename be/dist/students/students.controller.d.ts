import { StudentsService } from './students.service';
export declare class CreateTrialDto {
    studentId: number;
    dealId: number;
    trialDate: string;
    school: string;
    instructor?: string;
}
export declare class StudentsController {
    private studentsService;
    constructor(studentsService: StudentsService);
    findAll(req: any): Promise<any>;
    findTrials(req: any): Promise<any>;
    createTrial(body: CreateTrialDto, req: any): Promise<any>;
}
