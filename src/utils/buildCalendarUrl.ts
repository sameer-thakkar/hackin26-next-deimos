import dayjs from 'Utils/dayjsUtil';

import { CALENDAR } from 'Constants/constants';

async function getGoogleCalendarUrl(event: any) {
	let calendarUrl;
	calendarUrl = 'https://calendar.google.com/calendar/render';
	calendarUrl += '?action=TEMPLATE';
	calendarUrl += `&dates=${dayjs(`${event.startDate}T${event.startTime}Z`)
		.tz(event.timeZone)
		.format('YYYYMMDDTHHmmss')}`;
	calendarUrl += `/${dayjs(`${event.startDate}T${event.startTime}Z`)
		.tz(event.timeZone)
		.add(event.duration)
		.format('YYYYMMDDTHHmmss')}`;
	calendarUrl += `&location=${encodeURIComponent(event.location)}`;
	calendarUrl += `&text=${encodeURIComponent(event.title)}`;
	calendarUrl += `&details=${encodeURIComponent(event.description)}`;
	calendarUrl += `&ctz=${encodeURIComponent(event.timeZone)}`;
	return calendarUrl;
}
async function getOutlookCalendarUrl(event: any) {
	let calendarUrl = 'https://calendar.live.com/calendar/calendar.aspx?';
	calendarUrl += '&rru=addevent';
	calendarUrl += `&dtstart=${dayjs(`${event.startDate}T${event.startTime}Z`)
		.tz(event.timeZone)
		.clone()
		.tz('UTC')
		.format()}`;
	calendarUrl += `&dtend=${dayjs(`${event.startDate}T${event.startTime}Z`)
		.tz(event.timeZone)
		.add(event.duration)
		.clone()
		.tz('UTC')
		.format()}`;
	calendarUrl += `&location=${encodeURIComponent(event.location)}`;
	calendarUrl += `&summary==${encodeURIComponent(event.title)}`;
	return calendarUrl;
}
async function getDefaultCalendarUrl(event: any, isCrappyIE: any) {
	let calendarUrl = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'BEGIN:VEVENT',
		`URL:${document.URL}`,
		`DTSTART:${dayjs(`${event.startDate}T${event.startTime}Z`)
			.tz(event.timeZone)
			.clone()
			.tz('UTC')
			.format('YYYYMMDDTHHmmssZ')
			.replace('+00:00', 'Z')}`,
		`DTEND:${dayjs(`${event.startDate}T${event.startTime}Z`)
			.tz(event.timeZone)
			.add(event.duration)
			.clone()
			.tz('UTC')
			.format('YYYYMMDDTHHmmssZ')
			.replace('+00:00', 'Z')}`,
		`SUMMARY:${event.title}`,
		`DESCRIPTION:${event.description}`,
		`LOCATION:${event.location}`,
		'END:VEVENT',
		'END:VCALENDAR',
	].join('\n');

	if (!isCrappyIE) {
		calendarUrl = encodeURI(
			`data:text/calendar;charset=utf8,${calendarUrl}`,
		);
	}
	return calendarUrl;
}

// @ts-expect-error TS(7006): Parameter 'event' implicitly has an 'any' type.
export async function buildCalendarUrl(event, type, isCrappyIE) {
	let calendarUrl = '';
	switch (type) {
		case CALENDAR.GOOGLE:
			await getGoogleCalendarUrl(event).then(response => {
				calendarUrl = response;
			});
			break;
		case CALENDAR.OUTLOOK:
			await getOutlookCalendarUrl(event).then(response => {
				calendarUrl = response;
			});
			break;
		default:
			await getDefaultCalendarUrl(event, isCrappyIE).then(response => {
				calendarUrl = response;
			});
	}
	return calendarUrl;
}
