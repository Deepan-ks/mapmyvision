import { PRIVACY_CONTACT } from '../lib/consent'
import { ChevronLeft } from '../ui/icons'

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-1 border-t border-mist pt-5">
    <h2 className="text-xl font-semibold">{title}</h2>
    <p className="text-slate">{children}</p>
  </section>
)

export function Privacy() {
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-5 pb-20 pt-[max(env(safe-area-inset-top),1rem)]">
      <a href="#" className="inline-flex min-h-11 items-center gap-1 font-semibold"><ChevronLeft width={20} height={20} /> Back to your board</a>
      <div className="space-y-2">
        <h1 className="text-4xl font-semibold">Privacy</h1>
        <p className="text-lg text-slate">What we keep, why, and how to remove it.</p>
      </div>
      <Section title="Your photos">Your original photos stay on your phone. They are resized and kept in this browser only. They are never uploaded.</Section>
      <Section title="If you save your board online">Only if you tick "Save my board online", we keep a compressed copy of the finished board image and the goals you wrote, behind a private link. Anyone with the link can open the image, so keep it to yourself.</Section>
      <Section title="If you choose WhatsApp reminders">Only if you tick the consent box, we keep your mobile number, the time you agreed and the version of the wording you saw. We use it to send the reminders you asked for about your own goals. No offers or promotions. Reply STOP to stop.</Section>
      <Section title="Anonymous counts">We count how many people reach each step, for example "downloaded". This holds a random id kept in your browser and the step name. There is no name, number or IP address.</Section>
      <Section title="How long we keep it">Until you delete it. There is no automatic deletion yet.</Section>
      <section className="space-y-3 border-t border-mist pt-5">
        <h2 className="text-xl font-semibold">Delete my data</h2>
        <p className="text-slate">Delete a saved board, its goals, its stored image and your number yourself.</p>
        <a href="#delete" data-testid="to-delete" className="press inline-flex min-h-12 items-center rounded-control bg-ink px-5 font-semibold text-white">Delete my data</a>
      </section>
      <Section title="Contact">{PRIVACY_CONTACT}</Section>
    </main>
  )
}
