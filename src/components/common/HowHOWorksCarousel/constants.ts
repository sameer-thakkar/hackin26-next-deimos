import type { THowItWorksSlide } from './types';

export const DEFAULT_SLIDES: THowItWorksSlide[] = [
	{
		id: 'curate-experiences',
		title: 'We curate the best ways to experience',
		description:
			'We research and organise all unique experiences - from tickets to tours to special combos - so you get all the choices without the clutter.',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/how_it_works_1.png',
		videoUrl:
			'https://cdn-imgix.headout.com/media/videos/how_it_works_1.mp4',
	},
	{
		id: 'partner-with-best',
		title: 'We partner with the best',
		description:
			'Every supplier is vetted for quality, reliability, and value so you only get top rated experiences. No surprises, no disappointments.',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/how_it_works_2.png',
		videoUrl:
			'https://cdn-imgix.headout.com/media/videos/how_it_works_2_1.mp4',
	},
	{
		id: 'best-options',
		title: 'All the best options, in one place',
		description:
			'Each experience is thoughtfully organised to give you maximum availability, great value and an easy way to choose.',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/how_it_works_3.png',
		videoUrl:
			'https://cdn-imgix.headout.com/media/videos/how_it_works_3.mp4',
	},
	{
		id: 'peace-of-mind',
		title: 'Book with complete peace of mind',
		description:
			'Free cancellations, Flexible payments, and 24/7 support - thoughtfully designed for flexibility, assurance, and total peace of mind.',
		imageUrl:
			'https://cdn-imgix.headout.com/media/images/how_it_works_4.png',
		videoUrl:
			'https://cdn-imgix.headout.com/media/videos/how_it_works_4.mp4',
	},
];

export const CAROUSEL_CONFIG = {
	AUTO_PLAY_TIME_MS: 5000,
	LOOP: true,
	SHOW_NAVIGATION: true,
};
