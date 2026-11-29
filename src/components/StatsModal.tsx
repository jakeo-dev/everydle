import { useState } from "react";

import { Game } from "@/types";
import { getLetterColor } from "@/utility";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";

export default function StatsModal({
  visibility,
  titleText,
  subtitleText,
  onConfirm,
  onCancel,
  games,
  guessedWords,
}: {
  visibility: boolean;
  titleText: string;
  subtitleText?: string;
  onConfirm?: (wordEfficacies: Map<string, number>) => void;
  onCancel?: () => void;
  games: Game[];
  guessedWords: string[];
}) {
  const [chartBarVisible, setChartBarVisible] = useState<number | null>(null);

  const numGuessedWords = guessedWords.length;
  const numSolvedGames = games.filter((game) => game.solved).length;
  const totalGames = games.length;
  const gamesSolvedPerGuess =
    games.filter((game) => game.solved).length / guessedWords.length;
  const wordEfficacies = new Map<string, number>(
    guessedWords.map((word) => [word, 0]),
  );

  let solvedWordIndicesSum = 0;
  let solvedWordIndicesTotal = 0;

  for (let g = 0; g < games.length; g++) {
    // if game is solved, find solvedWordIndex by looking through each letter of previous words (else the most recent guessed word by default)
    const greenLetters = new Set<number>();
    for (let i = 0; i < guessedWords.length; i++) {
      const currentGuessedWordLetters = guessedWords[i].split("");

      for (let j = 0; j < currentGuessedWordLetters.length; j++) {
        if (
          getLetterColor(
            guessedWords[i],
            currentGuessedWordLetters[j],
            j,
            games[g].answer,
          ) === "green"
        )
          greenLetters.add(j);
      }

      if (greenLetters.size >= 5) {
        solvedWordIndicesSum += i + 1;
        solvedWordIndicesTotal++;
        wordEfficacies.set(
          guessedWords[i],
          (wordEfficacies.get(guessedWords[i]) ?? 0) + 1,
        );

        break;
      }
    }
  }

  const averageGuessesUntilSolved =
    solvedWordIndicesSum / solvedWordIndicesTotal;

  return (
    <div
      className={`fixed top-0 left-0 z-40 flex h-full w-full items-center justify-center overflow-auto bg-black/50 text-left ${
        visibility ? "visible-fade" : "invisible-fade"
      }`}
      onKeyDown={(e) => {
        if (onCancel && e.key === "Escape") onCancel?.();
      }}
      tabIndex={0}
    >
      <div className="relative w-[95vw] rounded-xl bg-neutral-100/70 p-6 shadow-md backdrop-blur-lg sm:max-w-md md:p-10 dark:bg-neutral-800/70">
        {onCancel && (
          <button
            className="absolute top-7 right-8 cursor-pointer text-lg transition hover:text-neutral-500 active:text-neutral-400 dark:text-neutral-300 dark:hover:text-neutral-400 dark:active:text-neutral-500"
            onClick={() => onCancel?.()}
          >
            <FontAwesomeIcon icon={faXmark} aria-label="Close" title="Close" />
          </button>
        )}

        <h1 className="pr-4 text-lg font-medium text-pretty md:text-xl dark:text-white">
          {titleText}
        </h1>
        {subtitleText && (
          <p className="mt-4 text-sm text-pretty md:text-base dark:text-neutral-200">
            {subtitleText}
          </p>
        )}

        <div className="mt-6">
          <div className="flex gap-2">
            <span className="block flex-[0.5] text-left text-lg md:text-xl">
              <b>{numGuessedWords}</b>
            </span>
            <span className="block flex-1 text-right text-sm text-pretty text-neutral-600 md:text-base dark:text-neutral-400">
              guesses
            </span>
          </div>
          <div className="mt-2 flex gap-2 md:mt-3">
            <span className="block flex-[0.5] text-left text-lg md:text-xl">
              <b>{numSolvedGames}</b>
              <span className="block text-sm md:text-base">
                of {totalGames}
              </span>
            </span>
            <span className="block flex-1 text-right text-sm text-pretty text-neutral-600 md:text-base dark:text-neutral-400">
              Wordles solved
            </span>
          </div>
          <div className="mt-2 flex gap-2 md:mt-3">
            <span className="block flex-[0.5] text-left text-lg md:text-xl">
              <b>{gamesSolvedPerGuess.toFixed(1)}</b>
            </span>
            <span className="block flex-1 text-right text-sm text-pretty text-neutral-600 md:text-base dark:text-neutral-400">
              Wordles solved per guess
            </span>
          </div>
          <div className="mt-2 flex gap-2 md:mt-3">
            <span className="block flex-[0.5] text-left text-lg md:text-xl">
              <b>{averageGuessesUntilSolved.toFixed(1)}</b>
            </span>
            <span className="block flex-1 text-right text-sm text-pretty text-neutral-600 md:text-base dark:text-neutral-400">
              average guesses per game
            </span>
          </div>
          <div className="mt-2 flex gap-2 md:mt-3">
            <span className="block flex-1 text-left text-sm text-pretty text-neutral-600 md:text-base dark:text-neutral-400">
              Guessed words effectiveness
            </span>
          </div>
          <div className="mt-1 flex h-36 items-end md:mt-1.5">
            <div className="-ml-3 flex h-full w-fit flex-col pr-1 text-right text-[0.65rem] text-neutral-500 md:text-xs">
              <p className="flex-1">{Math.max(...wordEfficacies.values())}</p>
              <p className="flex-1">
                {Math.floor(Math.max(...wordEfficacies.values()) / 2)}
              </p>
              <p className="mt-auto justify-center">1</p>
            </div>
            {Array.from(wordEfficacies.entries()).map(([word, num], i) => (
              <button
                key={word}
                className={`group flex h-full flex-1 flex-col bg-black/5 px-[0.3px] pt-2 md:px-[0.5px] dark:bg-white/5 ${chartBarVisible === i ? "bg-black/10 dark:bg-white/10" : "hover:bg-black/10 dark:hover:bg-white/10"}`}
                onClick={() =>
                  setChartBarVisible((prev) => (prev === i ? null : i))
                }
              >
                <div
                  className={`relative z-90 mt-auto ${(i + 1) % 2 === 0 ? "bg-neutral-400/80" : i % 4 === 0 ? "bg-green-600/70" : "bg-yellow-600/70"} `}
                  style={{
                    height: `${(num / Math.max(...wordEfficacies.values())) * 100}%`,
                  }}
                >
                  <div
                    className={`${chartBarVisible === i ? "visible-fade" : "invisible-fade group-hover:visible-fade"} absolute -bottom-18 left-1/2 -translate-x-1/2 transform rounded-md border-2 border-neutral-400/40 bg-neutral-100/90 p-2 text-center text-xs whitespace-nowrap shadow-xs backdrop-blur-lg md:text-sm dark:bg-black/90`}
                  >
                    <div className="flex gap-3 px-1 text-neutral-500 dark:text-neutral-400">
                      <p className="flex-1">Guess {i + 1}</p>{" "}
                      <p className="flex-1 text-right">{word}</p>
                    </div>
                    <p className="mt-1 rounded-md px-1 py-0.5 text-left">
                      Solved <b>{num}</b> Wordles
                    </p>
                  </div>
                  {/* <p
                  className={`${i % 5 ? "" : "hidden"} absolute top-4 left-1/2 -translate-x-1/2 transform text-center text-xs whitespace-nowrap text-neutral-600 md:text-sm dark:text-neutral-400`}
                >
                  {i + 1} / {wordEfficacies.size}
                </p> */}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="float-right mt-6 flex gap-2">
          {onCancel && (
            <button
              className="cursor-pointer rounded-full border-2 border-neutral-500/80 bg-transparent px-5 py-2 text-sm text-black transition hover:bg-neutral-500/20 active:bg-neutral-500/30 md:text-base dark:border-neutral-200/80 dark:text-white dark:hover:bg-neutral-200/20 dark:active:bg-neutral-200/30"
              onClick={() => {
                onCancel?.();
              }}
            >
              Close
            </button>
          )}
          {onConfirm && (
            <button
              className="cursor-pointer rounded-full bg-neutral-700/80 px-5 py-2 text-left text-sm text-white transition hover:bg-neutral-700/70 active:bg-neutral-700/60 md:text-base dark:bg-neutral-100/80 dark:text-black dark:hover:bg-neutral-100/70 dark:active:bg-neutral-100/60"
              onClick={() => onConfirm?.(wordEfficacies)}
            >
              Share
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
