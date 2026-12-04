declare module "zxcvbn" {
  interface ZxcvbnResult {
    score: 0 | 1 | 2 | 3 | 4;
    guesses: number;
    feedback: {
      warning: string;
      suggestions: string[];
    };
  }
  function zxcvbn(password: string, userInputs?: string[]): ZxcvbnResult;
  export default zxcvbn;
}
