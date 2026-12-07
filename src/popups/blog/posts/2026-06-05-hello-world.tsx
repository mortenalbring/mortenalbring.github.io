import {Localized} from '../../../i18n';
import type {BlogPostMeta} from '../blogPosts';

export const meta: BlogPostMeta = {
    date: '2026-06-05',
    title: {en: 'Hello, world', no: 'Hei, verden'},
};

export default function HelloWorld() {
    return (
        <Localized>{{
            en: <>
                <p>Welcome to my blog! Posts will appear here as I write them.</p>
                <p>This site is a Windows 95 / 98 themed personal page — drag
                    windows around, double-click icons, poke through the start menu.</p>
                <p>Toggle the <strong>EN / NO</strong> button in the taskbar to
                    see Norwegian translations of the content.</p>
            </>,
            no: <>
                <p>Velkommen til bloggen min! Innlegg dukker opp her etter hvert som jeg skriver dem.</p>
                <p>Denne siden er en personlig side i Windows 95 / 98-stil — dra
                    vinduer rundt, dobbeltklikk på ikoner, utforsk startmenyen.</p>
                <p>Trykk på <strong>EN / NO</strong>-knappen i oppgavelinjen
                    for å bytte språk.</p>
            </>,
        }}</Localized>
    );
}
