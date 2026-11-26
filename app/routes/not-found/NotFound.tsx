import styles from "./NotFound.module.css";
import type { Route } from "./+types/NotFound";

export function loader({}: Route.LoaderArgs) {
    throw new Response("Page not found.", { status: 404 });
}

export function NotFound() {
    return (
        <main className={styles.notFound}>
            <h1>Not found</h1>
        </main>
    );
}
