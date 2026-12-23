import React, { useEffect, useState, useCallback } from 'react';
import { Flame, Trophy, CheckCircle2, XCircle, Layers, Compass } from 'lucide-react';
import { fetchTodayQuiz, submitQuizAttempt, fetchQuizHistory } from '../api/quiz';
import { fetchActiveQuests, fetchCompletedQuests, submitQuestAttempt } from '../api/quests';

export default function QuizQuestsSection({ user, token }) {
  const [tab, setTab] = useState('quiz'); // 'quiz' | 'quests'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Quiz state
  const [quizData, setQuizData] = useState(null);
  const [history, setHistory] = useState([]);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  // Quest state
  const [quests, setQuests] = useState([]);
  const [completedQuests, setCompletedQuests] = useState([]);
  const [activeQuestId, setActiveQuestId] = useState(null);
  const [questAnswers, setQuestAnswers] = useState({});
  const [questResults, setQuestResults] = useState({});
  const [submittingQuest, setSubmittingQuest] = useState(false);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const [todayRes, histRes, activeRes, compRes] = await Promise.all([
        fetchTodayQuiz({ token }),
        fetchQuizHistory({ token }),
        fetchActiveQuests({ token }),
        fetchCompletedQuests({ token })
      ]);
      setQuizData(todayRes);
      setHistory(histRes.attempts || []);
      setQuests(activeRes.quests || []);
      setCompletedQuests(compRes.completed || []);
    } catch (err) {
      setError(err.message || 'Could not load quizzes and quests.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmitQuiz = async (quiz) => {
    const answers = quiz.questions.map((_, i) =>
      quizAnswers[quiz._id]?.[i] !== undefined ? quizAnswers[quiz._id][i] : null
    );
    setSubmittingQuiz(true);
    setError('');
    try {
      const res = await submitQuizAttempt(quiz._id, answers, { token });
      setQuizResult({ quizId: quiz._id, ...res });
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to submit quiz.');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleSubmitQuest = async (quest) => {
    const answers = quest.questions.map((_, i) =>
      questAnswers[quest._id]?.[i] !== undefined ? questAnswers[quest._id][i] : null
    );
    setSubmittingQuest(true);
    setError('');
    try {
      const res = await submitQuestAttempt(quest._id, answers, { token });
      setQuestResults((prev) => ({ ...prev, [quest._id]: res }));
      setActiveQuestId(null);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to submit quest.');
    } finally {
      setSubmittingQuest(false);
    }
  };

  if (user && user.verificationStatus !== 'verified') {
    return (
      <div className="card" data-testid="quiz-verification-required">
        <h2 className="card-title">Daily Dose & Side Quests</h2>
        <p className="card-subtitle">
          Verify your UNILAG Pharmacy student status to unlock daily quizzes and side quests.
        </p>
      </div>
    );
  }

  return (
    <div className="card" data-testid="quiz-quests-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <div>
          <h2 className="card-title" style={{ marginBottom: '4px' }}>Daily Dose & Side Quests</h2>
          <p className="card-subtitle" style={{ margin: 0 }}>
            Test your pharmacy knowledge daily and earn points through challenges.
          </p>
        </div>
        {quizData?.streak && (
          <div style={{ display: 'flex', gap: '12px', fontSize: '13px' }} data-testid="quiz-streak-banner">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
              <Flame size={15} color="#f97316" />
              {quizData.streak.currentStreak} day streak
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
              <Trophy size={15} color="#eab308" />
              Best: {quizData.streak.longestStreak}
            </span>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button
          type="button"
          className={`btn ${tab === 'quiz' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('quiz')}
          data-testid="tab-daily-quiz"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <Layers size={14} /> Daily Dose Quiz
        </button>
        <button
          type="button"
          className={`btn ${tab === 'quests' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('quests')}
          data-testid="tab-side-quests"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <Compass size={14} /> Side Quests ({quests.length})
        </button>
      </div>

      {error && (
        <div role="alert" style={{ padding: '10px 12px', borderRadius: '8px', background: 'rgba(239,68,68,0.12)', color: '#ef4444', marginBottom: '12px', fontSize: '13px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Loading...</p>
      ) : tab === 'quiz' ? (
        <div data-testid="daily-quiz-panel">
          {!quizData?.quizzes?.length ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              No Daily Dose quiz is published for today{quizData?.dateKey ? ` (${quizData.dateKey})` : ''}. Check back soon!
            </p>
          ) : (
            quizData.quizzes.map((quiz) => (
              <div key={quiz._id} style={{ border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
                <h3 style={{ margin: '0 0 4px' }}>{quiz.title}</h3>
                <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--text-muted)' }}>
                  {quiz.topic ? `${quiz.topic} • ` : ''}{quiz.questionCount} question(s)
                </p>

                {quiz.attempted ? (
                  <div data-testid="quiz-completed-summary" style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={16} color="var(--success, #16a34a)" />
                    <span>
                      Completed today — Score: <strong>{quiz.score}/{quiz.total}</strong>
                    </span>
                  </div>
                ) : quiz.questions ? (
                  <div>
                    {quiz.questions.map((q, idx) => (
                      <div key={q._id || idx} style={{ marginBottom: '14px' }}>
                        <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
                          {idx + 1}. {q.text}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {q.options.map((opt, optIdx) => (
                            <label key={optIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                              <input
                                type="radio"
                                name={`quiz-${quiz._id}-q-${idx}`}
                                checked={quizAnswers[quiz._id]?.[idx] === optIdx}
                                onChange={() =>
                                  setQuizAnswers((prev) => ({
                                    ...prev,
                                    [quiz._id]: { ...(prev[quiz._id] || {}), [idx]: optIdx }
                                  }))
                                }
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={submittingQuiz}
                      onClick={() => handleSubmitQuiz(quiz)}
                      data-testid="submit-quiz-btn"
                    >
                      {submittingQuiz ? 'Submitting...' : 'Submit Daily Dose'}
                    </button>
                  </div>
                ) : (
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    You have already completed today&apos;s Daily Dose attempt.
                  </p>
                )}

                {quizResult && quizResult.quizId === quiz._id && (
                  <div style={{ marginTop: '14px', padding: '12px', borderRadius: '8px', background: 'rgba(34,197,94,0.08)', fontSize: '13px' }}>
                    <strong>Result: {quizResult.score}/{quizResult.total}</strong>
                    {quizResult.points?.awarded ? ` • +${quizResult.points.points} pts` : ''}
                    <ul style={{ margin: '8px 0 0', paddingLeft: '18px' }}>
                      {(quizResult.review || []).map((r, i) => (
                        <li key={i} style={{ marginBottom: '4px' }}>
                          Q{i + 1}: {r.correct ? 'Correct' : 'Incorrect'}
                          {r.explanation ? ` — ${r.explanation}` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))
          )}

          {history.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <h4 style={{ marginBottom: '8px' }}>Recent Attempts</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px' }}>
                {history.slice(0, 10).map((h) => (
                  <div key={h._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', border: '1px solid var(--border)', borderRadius: '8px' }}>
                    <span>{h.quiz?.title || 'Daily Quiz'} ({h.dateKey})</span>
                    <strong>{h.score}/{h.total}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div data-testid="side-quests-panel">
          {!quests.length ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No active side quests right now.</p>
          ) : (
            quests.map((quest) => {
              const localResult = questResults[quest._id];
              const isExpanded = activeQuestId === quest._id;
              return (
                <div key={quest._id} style={{ border: '1px solid var(--border)', borderRadius: '10px', padding: '16px', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                    <div>
                      <h3 style={{ margin: '0 0 4px' }}>{quest.title}</h3>
                      {quest.description && <p style={{ margin: '0 0 6px', fontSize: '13px', color: 'var(--text-muted)' }}>{quest.description}</p>}
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Difficulty: <strong style={{ textTransform: 'capitalize' }}>{quest.difficulty}</strong> • Pass: <strong>{quest.passMark}%</strong> • Reward: <strong>{quest.rewardPoints} pts</strong>
                      </div>
                    </div>
                    {quest.attempted ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                        {quest.result?.passed ? <CheckCircle2 size={15} color="#16a34a" /> : <XCircle size={15} color="#ef4444" />}
                        {quest.result?.score}/{quest.result?.total}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setActiveQuestId(isExpanded ? null : quest._id)}
                        data-testid={`start-quest-${quest._id}`}
                      >
                        {isExpanded ? 'Close' : 'Start Quest'}
                      </button>
                    )}
                  </div>

                  {isExpanded && quest.questions && (
                    <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
                      {quest.questions.map((q, idx) => (
                        <div key={q._id || idx} style={{ marginBottom: '12px' }}>
                          <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
                            {idx + 1}. {q.text}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {q.options.map((opt, optIdx) => (
                              <label key={optIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                                <input
                                  type="radio"
                                  name={`quest-${quest._id}-q-${idx}`}
                                  checked={questAnswers[quest._id]?.[idx] === optIdx}
                                  onChange={() =>
                                    setQuestAnswers((prev) => ({
                                      ...prev,
                                      [quest._id]: { ...(prev[quest._id] || {}), [idx]: optIdx }
                                    }))
                                  }
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={submittingQuest}
                        onClick={() => handleSubmitQuest(quest)}
                        data-testid={`submit-quest-${quest._id}`}
                      >
                        {submittingQuest ? 'Submitting...' : 'Submit Quest'}
                      </button>
                    </div>
                  )}

                  {localResult && (
                    <div style={{ marginTop: '10px', fontSize: '13px', fontWeight: 600 }}>
                      {localResult.passed
                        ? `Passed (${localResult.score}/${localResult.total}) — Earned ${localResult.pointsAwarded} pts!`
                        : `Not passed (${localResult.score}/${localResult.total}). Pass mark: ${localResult.passMark}%.`}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {completedQuests.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <h4 style={{ marginBottom: '8px' }}>Completed Quests</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px' }}>
                {completedQuests.map((c) => (
                  <div key={c._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', border: '1px solid var(--border)', borderRadius: '8px' }}>
                    <span>{c.quest?.title || 'Quest'}</span>
                    <span>
                      {c.score}/{c.total} • {c.passed ? `Passed (+${c.pointsAwarded} pts)` : 'Failed'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
