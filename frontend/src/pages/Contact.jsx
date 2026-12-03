import { useState } from 'react';
import { FaPaperPlane } from 'react-icons/fa';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-gray-900">Contact Us</h1>
      <p className="text-gray-500 mt-1 mb-8">We usually reply within 24 hours.</p>

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 bg-white rounded-3xl border border-blue-100 p-8">
          {sent ? (
            <div className="text-center py-16">
              <p className="text-5xl">✅</p>
              <h2 className="text-2xl font-bold text-gray-900 mt-4">Message sent!</h2>
              <p className="text-gray-500 mt-2">Thanks for reaching out. We'll get back to you shortly.</p>
              <button onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }} className="mt-6 text-blue-700 font-semibold hover:underline">Send another</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Name</label>
                <input required name="name" value={form.name} onChange={update} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                <input required type="email" name="email" value={form.email} onChange={update} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subject</label>
                <input required name="subject" value={form.subject} onChange={update} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Message</label>
                <textarea required name="message" rows={5} value={form.message} onChange={update} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" />
              </div>
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3.5 rounded-xl inline-flex items-center gap-2">
                Send Message <FaPaperPlane />
              </button>
            </form>
          )}
        </div>
        <div className="lg:col-span-2 space-y-6">
          {[
            { title: 'Email', value: 'support@blueshell.com' },
            { title: 'Phone', value: '+91 98765 43210' },
            { title: 'Address', value: '123 Harbor Road, Mumbai 400001, India' },
          ].map((c, i) => (
            <div key={i} className="bg-white rounded-2xl border border-blue-100 p-6">
              <p className="text-sm text-gray-500">{c.title}</p>
              <p className="font-semibold text-gray-900 mt-1">{c.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
