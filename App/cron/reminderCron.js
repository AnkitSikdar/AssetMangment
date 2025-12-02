const cron = require('node-cron');
const dayjs = require('dayjs');
const Reminder = require('../models/Reminder');
const User = require('../models/User');
const transporter = require('../config/mailer');
  const Notification = require('../models/Notification');
// helper: compute next remindAt for recurrence
function nextRemindAt(remindAt, recurrence){
  const d = dayjs(remindAt);
  switch(recurrence){
    case 'daily': return d.add(1, 'day').toDate();
    case 'weekly': return d.add(1, 'week').toDate();
    case 'monthly': return d.add(1, 'month').toDate();
    case 'yearly': return d.add(1, 'year').toDate();
    default: return null;
  }
}

// schedule: every minute (adjust as needed)
cron.schedule('* * * * *', async () => {
  try {
    const now = new Date();
    // find active reminders with remindAt <= now (not disabled)
    const due = await Reminder.find({ isActive: true, remindAt: { $lte: now } });

    if (!due || due.length === 0) return;

    for (const r of due) {
      try {
        // fetch user to get email
        const user = await User.findById(r.user).select('email firstName lastName');
        if (!user) continue;

        // send email if enabled
        if (r.channelEmail) {
          await transporter.sendMail({
            from: process.env.MAIL_USER,
            to: user.email,
            subject: r.subject,
            html: `<p>Hi ${user.firstName || ''},</p>
                   <p>${r.message}</p>
                   <p><small>Reminder for ${r.refType} scheduled at ${dayjs(r.remindAt).format('YYYY-MM-DD HH:mm')}</small></p>`
          });
        }

        // TODO: insert internal notification into Notification collection if channelNotification true
        // e.g., create Notification doc with user, type:'reminder', data:{...}
      

if (r.channelNotification) {
  await Notification.create({
    user: r.user,
    type: 'reminder',
    title: r.subject,
    message: r.message,
    refType: r.refType,
    refId: r._id
  });
}


        // update reminder as sent, and reschedule if recurrence exists
        const nextAt = nextRemindAt(r.remindAt, r.recurrence);
        if (nextAt) {
          r.remindAt = nextAt;
          r.sent = true;
          r.lastSentAt = new Date();
          await r.save();
        } else {
          r.sent = true;
          r.lastSentAt = new Date();
          // if no recurrence, you may keep record but set isActive false OR keep it as sent
          r.isActive = false;
          await r.save();
        }
      } catch (innerErr) {
        console.error('Error sending reminder', innerErr);
        // continue with other reminders
      }
    }
  } catch (err) {
    console.error('Reminder cron failure', err);
  }
});
