import {Localized} from '../../../i18n';
import type {BlogPostMeta} from '../blogPosts';

export const meta: BlogPostMeta = {
    date: '2026-06-04',
    title: {en: 'Coming soon', no: 'Kommer snart'},
};

export default function ComingSoon() {
    return (
        <Localized>{{
            en: <p>More posts on the way. Check back later for updates!</p>,
            no: <p>Flere innlegg på vei. Kom tilbake snart!</p>,
        }}</Localized>
    );
}
