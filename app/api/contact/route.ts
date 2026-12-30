import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const service = String(formData.get('service') || '').trim();
    const message = String(formData.get('message') || '').trim();
    const file = formData.get('attachment');

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Please fill out your name, email, and message.' },
        { status: 400 }
      );
    }

    const attachments: { filename: string; content: Buffer }[] = [];
    if (file instanceof File && file.size > 0) {
      const arrayBuffer = await file.arrayBuffer();
      attachments.push({
        filename: file.name,
        content: Buffer.from(arrayBuffer),
      });
    }

    const { error } = await resend.emails.send({
      from: "Jared's Computer Care <noreply@jaredscomputercare.com>",
      to: ['jared@jaredscomputercare.com'],
      replyTo: email,
      subject: `New Inquiry: ${service} - ${name}`,
      text: [
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Email: ${email}`,
        `Service: ${service}`,
        '',
        'Message:',
        message,
      ].join('\n'),
      attachments: attachments.length > 0 ? attachments : undefined,
    });

    if (error) {
      console.error('Resend error:', error);
      return NextResponse.json(
        { error: 'Failed to send email. Please email me directly at jared@jaredscomputercare.com.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Contact API error:', err);
    return NextResponse.json(
      { error: 'Unable to send message right now. Please try again later.' },
      { status: 500 }
    );
  }
}