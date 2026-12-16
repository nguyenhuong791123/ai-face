import { DataSource } from 'typeorm';
export declare class RagService {
    private dataSource;
    constructor(dataSource: DataSource);
    search(query: string): Promise<{
        query: string;
        answer: string;
        sources: any;
        confidence: number;
        responseTime: number;
    }>;
    private generateAnswer;
}
