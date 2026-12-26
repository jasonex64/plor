import { ButtonLink } from "./button-link";
import styles from "./footer.module.css";

// Every page's footer: the privacy policy, and the About page with its credits (docs/milestones/M14-14b-1-themes.md).
// Static, so signed-out visitors and Google's brand check see it in the served HTML (M02 2c). Signed in, the shell
// hides it: About and the privacy policy are in the settings sheet (docs/milestones/M14-14b-2b-1-shell.md, criterion 3).
// Neither page is fetched ahead: every page would pay for two that few open (docs/milestones/M46-faster-site.md).
export function Footer() {
  return (
    <footer className={styles.footer}>
      {/* When the day turns, once for every signed-out page: the front page's countdown card said it until M27 27c. */}
      <p className={styles.when}>New puzzles at midnight Pacific, every day.</p>
      <ButtonLink href="/privacy" prefetch={false}>Privacy policy</ButtonLink>
      <ButtonLink href="/about" prefetch={false}>About Plor</ButtonLink>
    </footer>
  );
}
