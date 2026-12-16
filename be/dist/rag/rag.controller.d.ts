import { RagService } from './rag.service';
export declare class RagController {
    private ragService;
    constructor(ragService: RagService);
    search(body: {
        query: string;
    }): Promise<{
        query: string;
        answer: string;
        sources: any;
        confidence: number;
        responseTime: number;
    }>;
}
