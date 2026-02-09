import dynamic from 'next/dynamic';

const Accordion = dynamic(
	() =>
		import(
			/* webpackChunkName: "Accordion" */ 'src/components/common/longformBlocks/Accordion'
		),
);

const TabWrapper = dynamic(
	() =>
		import(
			/* webpackChunkName: "TabWrapper" */ 'src/components/common/longformBlocks/TabWrapper'
		),
);

const RichText = dynamic(
	() =>
		import(
			/* webpackChunkName: "RichText" */ 'src/components/common/longformBlocks/RichText'
		),
);

const Card = dynamic(
	() =>
		import(
			/* webpackChunkName: "Card" */ 'src/components/common/longformBlocks/Card'
		),
);

const CardCarousel = dynamic(
	() =>
		import(
			/* webpackChunkName: "CardCarousel" */ 'src/components/common/longformBlocks/CardCarousel'
		),
);

const CardGrid = dynamic(
	() =>
		import(
			/* webpackChunkName: "CardGrid" */ 'src/components/common/longformBlocks/CardGrid'
		),
);

export const blockComponents = {
	accordion: Accordion,
	'tab-wrapper': TabWrapper,
	'richtext-block': RichText,
	card: Card,
	'carousel-section': CardCarousel,
	'grid-section': CardGrid,
};
