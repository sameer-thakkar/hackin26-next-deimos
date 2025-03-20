import { useRef } from 'react';
import dynamic from 'next/dynamic';

import { Text } from '@headout/eevee';
import {
	Swiper,
	type TSwiperRefActions,
} from '@headout/espeon/components/common/CustomSwiper';

import Conditional from 'Components/common/conditional';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';

import HighlightCard from './highlightCard';
import { highlightsRecipe } from './styles';
import type { TOverviewHighlights } from './types';

const NavigationButtons = dynamic(
	() =>
		import(
			/* webpackChunkName: 'NavigationButtons' */ 'Components/desktop/navigationButtons'
		),
	{
		ssr: false,
	},
);

const OverviewHighlights = ({ label, highlights }: TOverviewHighlights) => {
	const swiperRef = useRef<TSwiperRefActions>(null);
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	const styles = highlightsRecipe();

	return (
		<div className={styles.container}>
			<div
				className={styles.header}
				data-qa-marker='qaid-collection-overview-highlights-header'
			>
				<Text
					as='h2'
					textStyle='Semantics/Heading/Regular'
					color='semantic.text.grey.2'
				>
					{label}
				</Text>

				<Conditional if={highlights.length > 4}>
					<NavigationButtons
						showLeftArrow={showLeftArrow}
						showRightArrow={showRightArrow}
						prevSlide={() => {
							swiperRef.current?.prevSlide();
						}}
						nextSlide={() => {
							swiperRef.current?.nextSlide();
						}}
					/>
				</Conditional>
			</div>

			<div className={styles.highlights}>
				<Swiper
					swiperRef={swiperRef}
					nextPrevControls='hide'
					slidesToShow={4}
					slidesToScrollBy={4}
					slideWidth='variable'
					onSlideChanged={onSlideChanged}
					data-qa-marker='qaid-collection-overview-highlights-swiper'
				>
					{highlights.map((highlight, index) => (
						<HighlightCard
							key={highlight.name}
							index={index}
							highlight={highlight}
						/>
					))}
				</Swiper>
			</div>
		</div>
	);
};

export default OverviewHighlights;
