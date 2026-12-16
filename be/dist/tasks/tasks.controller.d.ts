import { TasksService } from './tasks.service';
export declare class TasksController {
    private tasksService;
    constructor(tasksService: TasksService);
    findAll(req: any): Promise<any>;
    getAlerts(req: any): Promise<any>;
    create(body: any): Promise<any>;
    updateStatus(id: string, body: {
        status: string;
    }): Promise<{
        success: boolean;
    }>;
}
