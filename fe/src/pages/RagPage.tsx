import React, { useState, useRef } from 'react';
import { ragApi } from '../api/rag';

const SUGGESTIONS = ['入塾手続きについて', '退塾の方法', '月謝・費用', '振替授業', 'パスワードリセット', 'LINE連携', '定期面談'];

export default function RagPage() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = async (q?: string) => {
    const searchQuery = q || query;
    if (!searchQuery.trim()) return;
    setLoading(true);
    setResult(null);
    const start = Date.now();
    try {
      const res = await ragApi.search(searchQuery);
      res.responseTime = ((Date.now() - start) / 1000).toFixed(2);
      setResult(res);
      setHistory(prev => [{ query: searchQuery, answer: res.answer, time: res.responseTime }, ...prev.slice(0, 4)]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">🔍 RAGナレッジ検索</div>
          <div className="page-subtitle">規約・FAQ文書からリアルタイム回答候補を生成（目標: 2秒以内）</div>
        </div>
      </div>

      {/* Search Box */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
          <input
            ref={inputRef}
            className="form-control"
            placeholder="質問を入力してください（例：入塾手続きについて教えてください）"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            style={{ flex: 1, fontSize: 15 }}
          />
          <button className="btn btn-primary" onClick={() => handleSearch()} disabled={loading} style={{ padding: '8px 24px' }}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16 }}></span> : '検索'}
          </button>
        </div>

        {/* Suggestions */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: '#9ca3af', marginRight: 4 }}>よく検索される:</span>
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => { setQuery(s); handleSearch(s); }}
              style={{ background: '#f0f9ff', color: '#0369a1', border: '1px solid #bae6fd', borderRadius: 999, padding: '3px 10px', fontSize: 12, cursor: 'pointer' }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
        {/* Result */}
        <div>
          {loading && (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <span className="spinner" style={{ width: 32, height: 32 }}></span>
              <div style={{ marginTop: 12, color: '#6b7280' }}>ナレッジベースを検索中...</div>
            </div>
          )}

          {result && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Answer */}
              <div className="card" style={{ borderLeft: '4px solid #6366f1' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: '#6366f1' }}>💬 AI回答</h3>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <span style={{ fontSize: 11, background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: 999 }}>
                      信頼度 {(result.confidence * 100).toFixed(0)}%
                    </span>
                    <span style={{ fontSize: 11, background: '#f0f9ff', color: '#0369a1', padding: '2px 8px', borderRadius: 999 }}>
                      ⚡ {result.responseTime}秒
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: 15, lineHeight: 1.7, color: '#374151' }}>{result.answer}</div>
                <div style={{ marginTop: 10, fontSize: 11, color: '#9ca3af' }}>
                  ※ AI生成の回答です。正確性については参照ドキュメントを確認してください
                </div>
              </div>

              {/* Sources */}
              {result.sources?.length > 0 && (
                <div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 10, color: '#374151' }}>📄 参照ドキュメント</h3>
                  {result.sources.map((src: any, i: number) => (
                    <div key={src.id} className="card" style={{ marginBottom: 10, padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: '#6366f1' }}>#{i + 1}</span>
                          <span style={{ fontWeight: 600, fontSize: 14 }}>{src.title}</span>
                          <span className="badge badge-blue" style={{ fontSize: 10 }}>{src.category}</span>
                        </div>
                        <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 600 }}>関連度 {(parseFloat(src.relevanceScore) * 100).toFixed(0)}%</span>
                      </div>
                      <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>{src.excerpt}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!result && !loading && (
            <div className="card empty-state">
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
              <h3>質問を入力してください</h3>
              <p>規約・FAQから関連する回答を2秒以内で提示します</p>
            </div>
          )}
        </div>

        {/* History */}
        <div>
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>🕐 検索履歴</h3>
            {history.map((h, i) => (
              <div key={i} style={{ padding: '8px 0', borderBottom: '1px solid #f3f4f6', cursor: 'pointer' }} onClick={() => { setQuery(h.query); handleSearch(h.query); }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 2 }}>{h.query}</div>
                <div style={{ fontSize: 11, color: '#9ca3af' }}>{h.answer?.substring(0, 60)}...</div>
                <div style={{ fontSize: 10, color: '#c4c4c4', marginTop: 2 }}>⚡ {h.time}秒</div>
              </div>
            ))}
            {!history.length && <div style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>履歴なし</div>}
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>⚙️ システム情報</h3>
            {[
              { label: '検索方式', value: 'BM25 + Rerank' },
              { label: 'ベクトルDB', value: 'pgvector (HNSW)' },
              { label: '目標応答時間', value: '< 2秒' },
              { label: 'RAG適合率目標', value: '≥ 95%' },
              { label: 'ハルシネーション率', value: '≤ 5%' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 12, borderBottom: '1px solid #f9fafb' }}>
                <span style={{ color: '#6b7280' }}>{item.label}</span>
                <span style={{ fontWeight: 600 }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}