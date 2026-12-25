import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';

export type AssessmentTrackKey = 'beginner' | 'advanced' | 'elite';
type DifficultyTier = 'Easy' | 'Average' | 'Difficult';

type PieceCode =
  | 'wK'
  | 'wQ'
  | 'wR'
  | 'wB'
  | 'wN'
  | 'wP'
  | 'bK'
  | 'bQ'
  | 'bR'
  | 'bB'
  | 'bN'
  | 'bP';

interface BoardConfig {
  pieces: Record<string, PieceCode>;
  highlightSquares?: string[];
  caption?: string;
}

interface AssessmentOption {
  label: string;
  isCorrect?: boolean;
  isUnsure?: boolean;
}

interface AssessmentQuestion {
  id: string;
  tier: DifficultyTier;
  points: number;
  title: string;
  question: string;
  board: BoardConfig;
  options: AssessmentOption[];
}

const SOLID_GLYPHS: Record<PieceCode, string> = {
  wK: '♚',
  wQ: '♛',
  wR: '♜',
  wB: '♝',
  wN: '♞',
  wP: '♟',
  bK: '♚',
  bQ: '♛',
  bR: '♜',
  bB: '♝',
  bN: '♞',
  bP: '♟',
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

const MiniChessBoard: React.FC<{ board: BoardConfig }> = ({ board }) => {
  const highlights = new Set(board.highlightSquares || []);
  return (
    <div className="mx-auto w-full max-w-[324px]">
      <div className="overflow-hidden rounded-xl border-2 border-[var(--border-gold)] bg-[#0b1526] p-1.5 shadow-md">
        <div className="grid grid-cols-8 overflow-hidden rounded-md">
          {RANKS.map((rank, rIdx) =>
            FILES.map((file, fIdx) => {
              const sq = `${file}${rank}`;
              const rankZeroBased = 7 - rIdx;
              const isDark = (fIdx + rankZeroBased) % 2 === 0;
              const isHighlighted = highlights.has(sq);
              const piece = board.pieces[sq];
              const isWhitePiece = piece?.startsWith('w');

              return (
                <div
                  key={sq}
                  className={`relative flex aspect-square select-none items-center justify-center ${
                    isDark ? 'bg-[#4f6d9a]' : 'bg-[#f0d9b5]'
                  } ${
                    isHighlighted
                      ? 'bg-[#d4af37]/65 ring-2 ring-inset ring-[#f4d56d]'
                      : ''
                  }`}
                >
                  {fIdx === 0 && (
                    <span
                      className={`pointer-events-none absolute left-[2px] top-[1px] text-[8px] font-bold leading-none ${
                        isDark ? 'text-[#f0d9b5]/80' : 'text-[#314766]/80'
                      }`}
                    >
                      {rank}
                    </span>
                  )}
                  {rIdx === 7 && (
                    <span
                      className={`pointer-events-none absolute bottom-[1px] right-[2px] text-[8px] font-bold leading-none ${
                        isDark ? 'text-[#f0d9b5]/80' : 'text-[#314766]/80'
                      }`}
                    >
                      {file}
                    </span>
                  )}
                  {piece && (
                    <span
                      aria-label={piece}
                      className={`text-[clamp(1.75rem,7.6vw,2.25rem)] leading-none ${
                        isWhitePiece
                          ? 'text-[#fffdf7] drop-shadow-[0_1px_1.5px_rgba(11,21,38,0.95)] [text-shadow:0_0_2.5px_#0b1526]'
                          : 'text-[#0c1424] drop-shadow-[0_1px_0.5px_rgba(255,255,255,0.45)]'
                      }`}
                    >
                      {SOLID_GLYPHS[piece]}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
      {board.caption && (
        <p className="mb-0 mt-2 text-center text-[0.72rem] font-semibold text-[var(--text-muted)]">
          {board.caption}
        </p>
      )}
    </div>
  );
};

// 20 Verified Chess Questions: 7 Easy (1 pt) + 7 Average (2 pts) + 6 Difficult (3 pts) = 39 pts max
const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // EASY (7 questions × 1 pt = 7 pts)
  {
    id: 'e1-knight',
    tier: 'Easy',
    points: 1,
    title: 'Knight Movement',
    question:
      'White to move: Which square can the highlighted Knight on d4 legally jump to?',
    board: {
      pieces: { a1: 'wK', d4: 'wN', h8: 'bK' },
      highlightSquares: ['d4'],
      caption: 'White Knight on d4',
    },
    options: [
      { label: 'f6' },
      { label: 'e6', isCorrect: true },
      { label: 'd6' },
      { label: 'f4' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'e2-check',
    tier: 'Easy',
    points: 1,
    title: 'Getting Out of Check',
    question:
      'White King on e1 is in check from the Black Rook on e8. Which move is LEGAL?',
    board: {
      pieces: { e1: 'wK', e8: 'bR', h8: 'bK' },
      highlightSquares: ['e1', 'e8'],
      caption: 'Check along the e-file',
    },
    options: [
      { label: 'King to e2' },
      { label: 'King to e7' },
      { label: 'King to f2', isCorrect: true },
      { label: 'Stay on e1' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'e3-castling',
    tier: 'Easy',
    points: 1,
    title: 'Special Move Rule',
    question:
      'Which special move lets the White King jump from e1 to g1 while the Rook moves from h1 to f1?',
    board: {
      pieces: {
        e1: 'wK',
        h1: 'wR',
        a1: 'wR',
        f2: 'wP',
        g2: 'wP',
        h2: 'wP',
        e8: 'bK',
      },
      highlightSquares: ['e1', 'h1'],
      caption: 'White to move · Starting squares',
    },
    options: [
      { label: 'En Passant' },
      { label: 'Kingside Castling (O-O)', isCorrect: true },
      { label: 'Pawn Promotion' },
      { label: 'Queenside Castling (O-O-O)' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'e4-pawn',
    tier: 'Easy',
    points: 1,
    title: 'Pawn Capture',
    question:
      'White to move: Which square can the White Pawn on d4 legally capture on?',
    board: {
      pieces: { a1: 'wK', d4: 'wP', d5: 'bP', e5: 'bP', h8: 'bK' },
      highlightSquares: ['d4'],
      caption: 'White Pawn on d4',
    },
    options: [
      { label: 'd5 (straight ahead)' },
      { label: 'e5 (diagonally forward)', isCorrect: true },
      { label: 'e4 (sideways)' },
      { label: 'd3 (backward)' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'e5-value',
    tier: 'Easy',
    points: 1,
    title: 'Piece Value',
    question:
      'Ignoring the King, which chess piece has the highest standard value (9 points)?',
    board: {
      pieces: {
        a1: 'wR',
        b1: 'wN',
        c1: 'wB',
        d1: 'wQ',
        e1: 'wK',
        e2: 'wP',
        h8: 'bK',
      },
      highlightSquares: ['a1', 'b1', 'c1', 'd1'],
      caption: 'Standard piece values',
    },
    options: [
      { label: 'Rook' },
      { label: 'Bishop' },
      { label: 'Queen', isCorrect: true },
      { label: 'Knight' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'e6-bishop',
    tier: 'Easy',
    points: 1,
    title: 'Bishop Movement',
    question:
      'The White Bishop starts on the dark square c1. Which square can it legally reach?',
    board: {
      pieces: { a1: 'wK', c1: 'wB', h8: 'bK' },
      highlightSquares: ['c1'],
      caption: 'White Bishop on c1',
    },
    options: [
      { label: 'c5' },
      { label: 'f1' },
      { label: 'f4', isCorrect: true },
      { label: 'e2' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'e7-stalemate',
    tier: 'Easy',
    points: 1,
    title: 'Game Ending Rule',
    question:
      'Black to move: The Black King on h8 has NO legal moves, but is NOT in check. What is this called?',
    board: {
      pieces: { h8: 'bK', g6: 'wQ', f6: 'wK' },
      highlightSquares: ['h8'],
      caption: 'Black to move',
    },
    options: [
      { label: 'Checkmate' },
      { label: 'Stalemate (Draw)', isCorrect: true },
      { label: 'Fork' },
      { label: 'Perpetual Check' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },

  // AVERAGE (7 questions × 2 pts = 14 pts)
  {
    id: 'a1-backrank',
    tier: 'Average',
    points: 2,
    title: 'Back-Rank Mate in 1',
    question:
      'White to move: Which move delivers an immediate back-rank CHECKMATE?',
    board: {
      pieces: {
        g8: 'bK',
        f7: 'bP',
        g7: 'bP',
        h7: 'bP',
        a1: 'wR',
        g1: 'wK',
        f2: 'wP',
        g2: 'wP',
        h2: 'wP',
      },
      highlightSquares: ['a1', 'g8'],
      caption: 'White to move · Mate in 1',
    },
    options: [
      { label: 'Ra8#', isCorrect: true },
      { label: 'Ra7' },
      { label: 'Ra6' },
      { label: 'Kh1' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'a2-fork',
    tier: 'Average',
    points: 2,
    title: 'Royal Knight Fork',
    question:
      'White to move: Which move forks BOTH the Black King (e8) and Black Queen (a8)?',
    board: {
      pieces: { e8: 'bK', a8: 'bQ', d5: 'wN', g1: 'wK' },
      highlightSquares: ['d5'],
      caption: 'White to move · Win the Queen',
    },
    options: [
      { label: 'Ne7' },
      { label: 'Nc7+', isCorrect: true },
      { label: 'Nb6' },
      { label: 'Nf6+' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'a3-pin',
    tier: 'Average',
    points: 2,
    title: 'Tactical Motif: Pin',
    question:
      'White’s Rook on e1 lines up with Black’s Knight (e6) and King (e8). Why can’t the Knight legally move?',
    board: {
      pieces: { e1: 'wR', e6: 'bN', e8: 'bK', g1: 'wK' },
      highlightSquares: ['e1', 'e6', 'e8'],
      caption: 'Alignment on the e-file',
    },
    options: [
      { label: 'Fork' },
      { label: 'Skewer' },
      { label: 'Absolute Pin', isCorrect: true },
      { label: 'Discovered Attack' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'a4-skewer',
    tier: 'Average',
    points: 2,
    title: 'Tactical Motif: Skewer',
    question:
      'White’s Bishop on b2 checks the Black King on f6, with the Black Queen behind it on g7. What is this tactic called?',
    board: {
      pieces: { b2: 'wB', f6: 'bK', g7: 'bQ', a1: 'wK' },
      highlightSquares: ['b2', 'f6', 'g7'],
      caption: 'Diagonal attack through the King',
    },
    options: [
      { label: 'Skewer', isCorrect: true },
      { label: 'Fork' },
      { label: 'Pin' },
      { label: 'Zwischenzug' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'a5-queenmate',
    tier: 'Average',
    points: 2,
    title: 'Queen Mate in 1',
    question:
      'White to move (Qd6, Ke6 vs Ke8): Which move delivers CHECKMATE in 1?',
    board: {
      pieces: { d6: 'wQ', e6: 'wK', e8: 'bK' },
      highlightSquares: ['d6', 'e8'],
      caption: 'White to move · Mate in 1',
    },
    options: [
      { label: '1. Qd7+' },
      { label: '1. Qe7#', isCorrect: true },
      { label: '1. Qc6' },
      { label: '1. Kd5' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'a6-opening',
    tier: 'Average',
    points: 2,
    title: 'Opening Principles',
    question:
      'After 1. e4 e5 2. Nf3 Nc6, which move best follows sound opening principles (develop & prepare to castle)?',
    board: {
      pieces: {
        a1: 'wR',
        b1: 'wN',
        c1: 'wB',
        d1: 'wQ',
        e1: 'wK',
        f1: 'wB',
        h1: 'wR',
        e4: 'wP',
        f3: 'wN',
        a8: 'bR',
        c8: 'bB',
        d8: 'bQ',
        e8: 'bK',
        f8: 'bB',
        g8: 'bN',
        h8: 'bR',
        e5: 'bP',
        c6: 'bN',
      },
      highlightSquares: ['f1'],
      caption: 'Position after 1. e4 e5 2. Nf3 Nc6',
    },
    options: [
      { label: '3. Qh5' },
      { label: '3. Bc4', isCorrect: true },
      { label: '3. h4' },
      { label: '3. a4' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'a7-discovered',
    tier: 'Average',
    points: 2,
    title: 'Discovered Check',
    question:
      'White to move: Which Knight move gives a DISCOVERED CHECK from the Rook on e1 while attacking the Black Queen on f5?',
    board: {
      pieces: { e1: 'wR', e4: 'wN', e8: 'bK', f5: 'bQ', g1: 'wK' },
      highlightSquares: ['e4', 'f5'],
      caption: 'White to move · Win the Queen',
    },
    options: [
      { label: '1. Nd6+', isCorrect: true },
      { label: '1. Nf6+' },
      { label: '1. Ng5+' },
      { label: '1. Nc5+' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },

  // DIFFICULT (6 questions × 3 pts = 18 pts)
  {
    id: 'd1-opposition',
    tier: 'Difficult',
    points: 3,
    title: 'Endgame Opposition',
    question:
      'White to move (Kd6, Pawn e5 vs Ke8): What is the ONLY winning move that seizes the opposition?',
    board: {
      pieces: { d6: 'wK', e5: 'wP', e8: 'bK' },
      highlightSquares: ['d6', 'e8'],
      caption: 'White to move · King + Pawn endgame',
    },
    options: [
      { label: '1. e6' },
      { label: '1. Kd5' },
      { label: '1. Ke6', isCorrect: true },
      { label: '1. Kc6' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'd2-square',
    tier: 'Difficult',
    points: 3,
    title: 'Rule of the Square',
    question:
      'White to move plays 1. a6. Can the Black King on f4 catch the passed pawn before it promotes on a8?',
    board: {
      pieces: { a5: 'wP', h1: 'wK', f4: 'bK' },
      highlightSquares: ['a5', 'f4'],
      caption: 'White to move · 1. a6!',
    },
    options: [
      { label: 'Yes — Black catches it with 1... Ke5' },
      { label: 'Yes — Black catches it with 1... Kf5' },
      {
        label: 'No — Black is outside the pawn’s square after 1. a6',
        isCorrect: true,
      },
      { label: 'The game is an immediate stalemate' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'd3-wrongbishop',
    tier: 'Difficult',
    points: 3,
    title: 'Endgame Evaluation',
    question:
      'White has Pawn h6, King f6, and Light-Squared Bishop d5. Black’s King stands on h8. What is the correct evaluation?',
    board: {
      pieces: { d5: 'wB', h6: 'wP', f6: 'wK', h8: 'bK' },
      highlightSquares: ['d5', 'h8'],
      caption: 'Bishop vs Corner King · h-pawn endgame',
    },
    options: [
      { label: 'Forced win for White by promoting h8=Q' },
      {
        label: 'Theoretical Draw (Wrong-Colored Bishop + Rook Pawn)',
        isCorrect: true,
      },
      { label: 'Forced win for Black' },
      { label: 'Mate in 2 with Bf7' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'd4-smothered',
    tier: 'Difficult',
    points: 3,
    title: 'Smothered Mate in 2',
    question:
      'White to move: Which SACRIFICE forces a classic Smothered Mate in 2 moves?',
    board: {
      pieces: {
        h8: 'bK',
        f8: 'bR',
        g7: 'bP',
        h7: 'bP',
        b3: 'wQ',
        h6: 'wN',
        g1: 'wK',
      },
      highlightSquares: ['b3', 'h6', 'h8'],
      caption: 'White to move · Mate in 2',
    },
    options: [
      { label: '1. Qg8+', isCorrect: true },
      { label: '1. Nf7+' },
      { label: '1. Qd5' },
      { label: '1. Qc4' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'd5-philidor',
    tier: 'Difficult',
    points: 3,
    title: 'Philidor Rook Endgame',
    question:
      'In the Philidor Defense (White has Rook + e-pawn vs Black’s Rook), where should Black’s Rook stay BEFORE White pushes e5?',
    board: {
      pieces: { e8: 'bK', h6: 'bR', e5: 'wK', e4: 'wP', a1: 'wR' },
      highlightSquares: ['h6'],
      caption: 'Black defending Rook endgame',
    },
    options: [
      { label: 'On the 6th rank (cutting off White’s King)', isCorrect: true },
      { label: 'Passively trapped on the 8th rank' },
      { label: 'Directly in front of the pawn on e5' },
      { label: 'On the 2nd rank behind White’s King' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
  {
    id: 'd6-enpassant',
    tier: 'Difficult',
    points: 3,
    title: 'Tournament Rules: En Passant',
    question:
      'Black’s pawn just jumped two squares from d7 to d5 beside White’s e5 pawn. Which statement is TRUE about En Passant?',
    board: {
      pieces: { e5: 'wP', d5: 'bP', e1: 'wK', h8: 'bK' },
      highlightSquares: ['e5', 'd5'],
      caption: 'Right after ...d7–d5',
    },
    options: [
      {
        label: 'White captures on d6, ONLY immediately on the very next turn',
        isCorrect: true,
      },
      { label: 'White can capture on d6 on any future turn' },
      { label: 'White’s pawn lands directly on d5 to capture' },
      { label: 'En passant is only allowed in the opening' },
      { label: "I don't know yet", isUnsure: true },
    ],
  },
];

const MAX_SCORE = ASSESSMENT_QUESTIONS.reduce((sum, q) => sum + q.points, 0);

interface LevelResult {
  track: AssessmentTrackKey;
  label: string;
  title: string;
  summary: string;
  focusAreas: string[];
  note?: string;
}

function getRecommendedLevel(score: number): LevelResult {
  if (score >= 27) {
    return {
      track: 'elite',
      label: 'Elite',
      title: 'Elite Class',
      summary:
        'Strong tactical accuracy and endgame understanding! You are ready for high-intensity competitive coaching and tournament preparation.',
      focusAreas: [
        'Deep calculation & candidate move discipline',
        'Opening repertoire building & opponent prep',
        'Master-level endgames & tournament clock sparring',
      ],
      note: 'Final placement in the Elite Class is confirmed directly by Coach Nezil.',
    };
  }
  if (score >= 13) {
    return {
      track: 'advanced',
      label: 'Intermediate / Advanced',
      title: 'Intermediate / Advanced Class',
      summary:
        'You have a solid grasp of chess fundamentals and basic tactics. Next up: sharper calculation, middlegame plans, and practical endgames.',
      focusAreas: [
        'Tactical combinations & calculation accuracy',
        'Middlegame strategy & positional plans',
        'Endgame fundamentals & structured peer sparring',
      ],
    };
  }
  return {
    track: 'beginner',
    label: 'Zero Knowledge / Beginner',
    title: 'Zero Knowledge / Beginner Class',
    summary:
      'Starting from strong fundamentals will build confidence fast and eliminate early mistakes. This class guides you step by step.',
    focusAreas: [
      'Chess rules, piece movements & board vision',
      'Core opening principles & king safety',
      'Basic checkmates & blunder prevention',
    ],
  };
}

function getTierBadgeClasses(tier: DifficultyTier): string {
  if (tier === 'Easy') {
    return 'border-[rgba(52,211,153,0.45)] bg-[rgba(52,211,153,0.14)] text-[var(--green)]';
  }
  if (tier === 'Average') {
    return 'border-[var(--border-gold)] bg-[rgba(212,175,55,0.18)] text-[var(--gold-light)]';
  }
  return 'border-[rgba(248,113,113,0.45)] bg-[rgba(248,113,113,0.14)] text-[var(--red)]';
}

interface LevelAssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTrack: (track: AssessmentTrackKey) => void;
  onBookOnline: () => void;
}

export const LevelAssessmentModal: React.FC<LevelAssessmentModalProps> = ({
  isOpen,
  onClose,
  onSelectTrack,
  onBookOnline,
}) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalQuestions = ASSESSMENT_QUESTIONS.length;
  const currentQuestion = ASSESSMENT_QUESTIONS[step];
  const selectedOptionIdx = answers[currentQuestion.id];
  const hasSelection = selectedOptionIdx !== undefined;

  const tierStats = (['Easy', 'Average', 'Difficult'] as DifficultyTier[]).map(
    (tier) => {
      const qs = ASSESSMENT_QUESTIONS.filter((q) => q.tier === tier);
      const correct = qs.filter((q) => {
        const idx = answers[q.id];
        return idx !== undefined && Boolean(q.options[idx]?.isCorrect);
      }).length;
      return { tier, correct, total: qs.length };
    }
  );

  const totalScore = ASSESSMENT_QUESTIONS.reduce((sum, q) => {
    const idx = answers[q.id];
    if (idx !== undefined && q.options[idx]?.isCorrect) {
      return sum + q.points;
    }
    return sum;
  }, 0);

  const scorePercent = Math.round((totalScore / MAX_SCORE) * 100);
  const progressPercent = showResult
    ? 100
    : Math.round(((step + (hasSelection ? 1 : 0)) / totalQuestions) * 100);

  const result = getRecommendedLevel(totalScore);

  const handleRestart = () => {
    setStep(0);
    setAnswers({});
    setShowResult(false);
  };

  const handleNext = () => {
    if (!hasSelection) return;
    if (step < totalQuestions - 1) {
      setStep((s) => s + 1);
    } else {
      setShowResult(true);
    }
  };

  const handleBack = () => {
    if (showResult) {
      setShowResult(false);
      setStep(totalQuestions - 1);
      return;
    }
    if (step > 0) setStep((s) => s - 1);
  };

  const ResultIcon =
    result.track === 'elite'
      ? Trophy
      : result.track === 'advanced'
        ? Award
        : Compass;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-assessment-title"
      onClick={onClose}
    >
      <div
        className="mca-card-shadow flex max-h-[92vh] w-full max-w-[800px] flex-col overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-alt)] px-5 py-4 sm:px-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[0.72rem] font-bold uppercase tracking-[0.09em] text-[var(--gold-light)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              MCA Chess Level Assessment
            </span>
            <h2
              id="level-assessment-title"
              className="m-0 mt-0.5 text-[1.18rem] font-extrabold tracking-[-0.02em] text-[var(--text)]"
            >
              {showResult
                ? 'Your Recommended Program'
                : 'Find Your Chess Level'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close level assessment"
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition hover:border-[var(--border-gold)] hover:text-[var(--gold-light)]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-[var(--bg-alt)]">
          <div
            className="h-full bg-[var(--gold)] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
          {!showResult ? (
            <div>
              <div className="mb-4 flex flex-col gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] px-3.5 py-2.5 text-[0.78rem] leading-snug text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <p className="m-0">
                  Answer honestly—your score serves as the{' '}
                  <strong className="font-semibold text-[var(--text)]">
                    recommended basis for your class level
                  </strong>{' '}
                  when enrolling.
                </p>
                <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.74rem] font-bold text-[var(--gold-light)]">
                  <span>7 Easy</span>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span>7 Average</span>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span>6 Difficult</span>
                </div>
              </div>

              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[0.72rem] font-extrabold uppercase tracking-[0.06em] ${getTierBadgeClasses(
                      currentQuestion.tier
                    )}`}
                  >
                    {currentQuestion.tier} · {currentQuestion.points} pt
                    {currentQuestion.points > 1 ? 's' : ''}
                  </span>
                  <span className="text-[0.8rem] font-bold text-[var(--gold-light)]">
                    {currentQuestion.title}
                  </span>
                </div>
                <span className="text-[0.76rem] font-bold uppercase tracking-[0.07em] text-[var(--text-muted)]">
                  Question {step + 1} of {totalQuestions}
                </span>
              </div>

              <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[324px_1fr]">
                <MiniChessBoard board={currentQuestion.board} />

                <div>
                  <h3 className="mb-4 mt-0 text-[1.04rem] font-extrabold leading-snug tracking-[-0.015em] text-[var(--text)] sm:text-[1.1rem]">
                    {currentQuestion.question}
                  </h3>

                  <div className="space-y-2">
                    {currentQuestion.options.map((opt, idx) => {
                      const selected = selectedOptionIdx === idx;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [currentQuestion.id]: idx,
                            }))
                          }
                          className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[0.86rem] font-semibold leading-snug transition ${
                            selected
                              ? 'border-[var(--border-gold)] bg-[rgba(212,175,55,0.14)] text-[var(--text)]'
                              : opt.isUnsure
                                ? 'border-dashed border-[var(--border)] bg-transparent text-[var(--text-muted)] hover:border-[var(--border-gold)]/50 hover:text-[var(--text)]'
                                : 'border-[var(--border)] bg-[var(--bg-alt)] text-[var(--text-muted)] hover:border-[var(--border-gold)]/60 hover:text-[var(--text)]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[0.68rem] font-extrabold transition ${
                              selected
                                ? 'border-[var(--gold)] bg-[var(--gold)] text-[var(--btn-primary-text)]'
                                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]'
                            }`}
                          >
                            {opt.isUnsure ? '?' : String.fromCharCode(65 + idx)}
                          </span>
                          <span className="flex-1">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl border border-[var(--border-gold)] bg-[rgba(212,175,55,0.15)] text-[var(--gold-light)]">
                <ResultIcon className="h-7 w-7" aria-hidden="true" />
              </div>

              <span className="text-[0.72rem] font-bold uppercase tracking-[0.1em] text-[var(--gold-light)]">
                Recommended Level
              </span>
              <h3 className="mb-2 mt-1 text-[1.55rem] font-extrabold leading-tight tracking-[-0.025em] text-[var(--text)]">
                {result.title}
              </h3>

              {/* Score + Difficulty Breakdown */}
              <div className="mx-auto mb-5 mt-4 max-w-[500px] rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4 text-left">
                <div className="mb-3 flex items-center justify-between text-[0.8rem]">
                  <span className="font-semibold text-[var(--text-muted)]">
                    Weighted Chess Score
                  </span>
                  <strong className="font-extrabold text-[var(--gold-light)]">
                    {totalScore} / {MAX_SCORE} ({scorePercent}%)
                  </strong>
                </div>

                <div className="mb-3 grid grid-cols-3 gap-2 text-center">
                  {tierStats.map(({ tier, correct, total }) => (
                    <div
                      key={tier}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-2"
                    >
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[0.62rem] font-extrabold uppercase tracking-[0.05em] ${getTierBadgeClasses(
                          tier
                        )}`}
                      >
                        {tier}
                      </span>
                      <strong className="mt-1 block text-[1rem] font-extrabold text-[var(--text)]">
                        {correct} / {total}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1 text-center text-[0.64rem] font-bold uppercase tracking-[0.04em]">
                  <div
                    className={`rounded-md py-1 ${
                      result.track === 'beginner'
                        ? 'bg-[var(--gold)] text-[var(--btn-primary-text)]'
                        : 'bg-[var(--surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    Zero / Beginner
                  </div>
                  <div
                    className={`rounded-md py-1 ${
                      result.track === 'advanced'
                        ? 'bg-[var(--gold)] text-[var(--btn-primary-text)]'
                        : 'bg-[var(--surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    Int / Adv
                  </div>
                  <div
                    className={`rounded-md py-1 ${
                      result.track === 'elite'
                        ? 'bg-[var(--gold)] text-[var(--btn-primary-text)]'
                        : 'bg-[var(--surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    Elite
                  </div>
                </div>
              </div>

              <p className="mx-auto mb-4 max-w-[54ch] text-[0.9rem] leading-relaxed text-[var(--text-muted)]">
                {result.summary}
              </p>

              <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--bg-alt)] p-4 text-left">
                <span className="mb-2.5 block text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--gold-light)]">
                  What You Will Focus On
                </span>
                <ul className="m-0 list-none space-y-2 p-0">
                  {result.focusAreas.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[0.86rem] text-[var(--text)]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold-light)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {result.note && (
                <p className="mb-4 mt-0 text-[0.78rem] font-semibold text-[var(--gold-light)]">
                  {result.note}
                </p>
              )}

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTrack(result.track);
                    onClose();
                  }}
                  className="mca-btn-primary inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-4 py-3 text-[0.88rem] font-bold transition hover:brightness-105"
                >
                  View {result.label} Class
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBookOnline();
                  }}
                  className="mca-btn-secondary inline-flex cursor-pointer items-center justify-center rounded-[10px] px-4 py-3 text-[0.86rem] font-bold transition hover:brightness-110 sm:shrink-0"
                >
                  Book Online 1-on-1
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--bg-alt)] px-5 py-3.5 sm:px-6">
          {!showResult ? (
            <>
              <button
                type="button"
                disabled={step === 0}
                onClick={handleBack}
                className={`mca-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[0.8rem] font-bold transition ${
                  step === 0
                    ? 'cursor-not-allowed opacity-40'
                    : 'cursor-pointer hover:brightness-110'
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back
              </button>

              <button
                type="button"
                disabled={!hasSelection}
                onClick={handleNext}
                className={`mca-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[0.82rem] font-bold transition ${
                  hasSelection
                    ? 'cursor-pointer hover:brightness-105'
                    : 'cursor-not-allowed opacity-45'
                }`}
              >
                {step === totalQuestions - 1 ? 'See My Level' : 'Next'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleBack}
                className="mca-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-[0.8rem] font-bold transition hover:brightness-110"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Review Last Question
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="mca-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-[0.8rem] font-bold transition hover:brightness-110"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Retake Quiz
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
