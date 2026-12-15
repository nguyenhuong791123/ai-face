import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class RagService {
  constructor(private dataSource: DataSource) {}

  async search(query: string) {
    // Simulate RAG search with keyword matching (demo mode)
    const keywords = query.toLowerCase().split(/\s+/);
    
    const docs = await this.dataSource.query(
      `SELECT id, title, content, category FROM knowledge_docs ORDER BY created_at ASC`
    );

    const scored = docs.map((doc: any) => {
      const text = (doc.title + ' ' + doc.content).toLowerCase();
      const score = keywords.reduce((acc: number, kw: string) => {
        const count = (text.match(new RegExp(kw, 'g')) || []).length;
        return acc + count;
      }, 0);
      return { ...doc, score };
    });

    const results = scored
      .filter((d: any) => d.score > 0)
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 3);

    if (!results.length) {
      return {
        query,
        answer: '該当するドキュメントが見つかりませんでした。別のキーワードで検索してください。',
        sources: [],
        confidence: 0,
        responseTime: 0.3,
      };
    }

    const topDoc = results[0];
    const answer = this.generateAnswer(query, topDoc.content);

    return {
      query,
      answer,
      sources: results.map((r: any) => ({
        id: r.id,
        title: r.title,
        excerpt: r.content.substring(0, 150) + '...',
        category: r.category,
        relevanceScore: Math.min(r.score / 10, 1).toFixed(2),
      })),
      confidence: 0.92,
      responseTime: 0.8,
    };
  }

  private generateAnswer(query: string, content: string): string {
    // Simple extraction-based answer generation for demo
    const sentences = content.split('。').filter(s => s.length > 10);
    const q = query.toLowerCase();
    
    const relevant = sentences.filter(s => {
      const keywords = q.split(/\s+/);
      return keywords.some(kw => s.toLowerCase().includes(kw));
    });

    if (relevant.length > 0) {
      return relevant.slice(0, 2).join('。') + '。';
    }
    
    return sentences.slice(0, 2).join('。') + '。';
  }
}