using System;
using System.Collections.Generic;

namespace HangmanServer
{
    class Program
    {
        static void Main(string[] args)
        {
            Console.WriteLine("=== Hangman Game Server ===");

            // The word to guess (you can randomize from a list)
            string[] words = { "computer", "programming", "server", "hangman", "network" };
            Random rand = new Random();
            string wordToGuess = words[rand.Next(words.Length)].ToUpper();

            char[] displayWord = new char[wordToGuess.Length];
            for (int i = 0; i < displayWord.Length; i++)
                displayWord[i] = '_';

            int maxAttempts = 6; // Number of allowed wrong guesses
            int attemptsLeft = maxAttempts;

            HashSet<char> guessedLetters = new HashSet<char>();

            while (attemptsLeft > 0 && new string(displayWord) != wordToGuess)
            {
                Console.WriteLine("\nWord: " + string.Join(" ", displayWord));
                Console.WriteLine("Guessed letters: " + string.Join(", ", guessedLetters));
                Console.WriteLine("Attempts left: " + attemptsLeft);
                Console.Write("Enter your guess (single letter): ");
                string input = Console.ReadLine().ToUpper();

                if (string.IsNullOrWhiteSpace(input) || input.Length != 1)
                {
                    Console.WriteLine("Invalid input. Please enter a single letter.");
                    continue;
                }

                char guess = input[0];

                if (guessedLetters.Contains(guess))
                {
                    Console.WriteLine("You already guessed that letter!");
                    continue;
                }

                guessedLetters.Add(guess);

                if (wordToGuess.Contains(guess))
                {
                    Console.WriteLine("Correct guess!");
                    for (int i = 0; i < wordToGuess.Length; i++)
                    {
                        if (wordToGuess[i] == guess)
                        {
                            displayWord[i] = guess;
                        }
                    }
                }
                else
                {
                    Console.WriteLine("Wrong guess!");
                    attemptsLeft--;
                }
            }

            if (new string(displayWord) == wordToGuess)
            {
                Console.WriteLine("\nCongratulations! You guessed the word: " + wordToGuess);
            }
            else
            {
                Console.WriteLine("\nGame Over! The word was: " + wordToGuess);
            }

            Console.WriteLine("Press any key to exit...");
            Console.ReadKey();
        }
    }
}
