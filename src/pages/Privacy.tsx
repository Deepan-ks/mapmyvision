import { PRIVACY_CONTACT } from '../lib/consent'

export function Privacy() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-4 pb-16">
      <a href="#" className="text-sm underline">← Back to MapMyVision</a>
      <h1 className="text-2xl font-bold" style={{ fontFamily: '"Playfair Display", serif' }}>Privacy</h1>
      <p className="text-stone-600">In plain language: what we keep, why, and how to remove it.</p>

      <section>
        <h2 className="font-bold">Your photos</h2>
        <p>Your original photos stay on your phone. They are resized and kept in your browser only, and are never uploaded.</p>
      </section>
      <section>
        <h2 className="font-bold">If you save your board online</h2>
        <p>Only if you tick "Save my board online", we keep a compressed copy of the finished board image and the goals you wrote, behind a private link. Anyone with the link can open the image, so keep it to yourself.</p>
      </section>
      <section>
        <h2 className="font-bold">If you choose WhatsApp reminders</h2>
        <p>Only if you tick the consent box, we keep your mobile number, the time you agreed and the version of the wording you saw. We use it to send the reminders you asked for about your own goals. No offers or promotions. Reply STOP to stop.</p>
      </section>
      <section>
        <h2 className="font-bold">Anonymous counts</h2>
        <p>We count how many people reach each step (for example "downloaded"). This holds a random id kept in your browser and the step name, with no name, number or IP address.</p>
      </section>
      <section>
        <h2 className="font-bold">How long</h2>
        <p>Until you delete it. There is no automatic deletion yet.</p>
      </section>
      <section>
        <h2 className="font-bold">Delete my data</h2>
        <p>You can delete a saved board, its goals, its stored image and your number yourself:</p>
        <a href="#delete" data-testid="to-delete" className="mt-2 inline-block rounded-xl bg-stone-900 px-4 py-3 font-semibold text-white">Delete my data</a>
      </section>
      <section>
        <h2 className="font-bold">Contact</h2>
        <p>{PRIVACY_CONTACT}</p>
      </section>
    </main>
  )
}
