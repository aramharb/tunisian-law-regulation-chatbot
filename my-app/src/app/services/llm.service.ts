import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

interface RetrievedLaw {
  فصل?: string;
  باب?: string;
  score: number;
}

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
  retrieved_laws?: RetrievedLaw[];
}

export interface RagResponse {
  content: string;
  retrievedLaws: RetrievedLaw[];
}

@Injectable({ providedIn: 'root' })
export class LlmService {
  private readonly apiUrl = 'http://localhost:3000/api/chat';
  private readonly searchUrl = 'http://localhost:3000/api/search';

  constructor(private http: HttpClient) {}

  /**
   * Generate a RAG-enhanced response using retrieved legal documents
   * The backend performs similarity search on laws.json before invoking the LLM
   */
  async generateResponse(prompt: string): Promise<string> {
    const result = await this.generateRagResponse(prompt);
    return result.content;
  }

  /**
   * Generate response with full RAG metadata including retrieved laws
   */
  async generateRagResponse(prompt: string): Promise<RagResponse> {
    const payload = {
      model: 'nvidia/nemotron-3-nano-30b-a3b:free',
      messages: [
        { role: 'user', content: prompt },
      ],
    };

    try {
      const response = await firstValueFrom(
        this.http.post<ChatCompletionResponse>(this.apiUrl, payload)
      );
      const content = response?.choices?.[0]?.message?.content?.trim() || 'تعذّر توليد رد في الوقت الحالي.';
      const retrievedLaws = response?.retrieved_laws || [];
      
      return { content, retrievedLaws };
    } catch (error) {
      console.error('LLM request failed:', error);
      return {
        content: 'تعذّر الاتصال بخدمة الذكاء الاصطناعي. حاول مرة أخرى.',
        retrievedLaws: []
      };
    }
  }

  /**
   * Search for relevant laws without generating an LLM response
   */
  async searchLaws(query: string, topK: number = 5): Promise<RetrievedLaw[]> {
    try {
      const response = await firstValueFrom(
        this.http.post<{ results: Array<{ document: RetrievedLaw; score: number }> }>(
          this.searchUrl,
          { query, top_k: topK }
        )
      );
      return response?.results?.map(r => ({ ...r.document, score: r.score })) || [];
    } catch (error) {
      console.error('Search request failed:', error);
      return [];
    }
  }
}
