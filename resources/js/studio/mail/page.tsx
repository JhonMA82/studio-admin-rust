import { mails } from './_components/data';
import { MailComponent } from './_components/mail';
import { DEFAULT_MAIL_LAYOUT, MAIL_LAYOUT_COOKIE } from './_components/mail-layout-config';

export default function Page() {
    let layout: number[] = [...DEFAULT_MAIL_LAYOUT];
    try {
        const cookie = document.cookie.split('; ').find((value) => value.startsWith(MAIL_LAYOUT_COOKIE + '='));
        const saved: unknown = cookie
            ? JSON.parse(decodeURIComponent(cookie.slice(MAIL_LAYOUT_COOKIE.length + 1)))
            : null;
        if (
            Array.isArray(saved) &&
            saved.length === layout.length &&
            saved.every((part: unknown) => typeof part === 'number' && part >= 0 && part <= 100)
        )
            layout = saved;
    } catch {
        // Malformed preference cookies use the original pane sizes.
    }

    return (
        <div className="h-dvh min-h-0 overflow-hidden">
            <MailComponent mails={mails} defaultLayout={layout} />
        </div>
    );
}
