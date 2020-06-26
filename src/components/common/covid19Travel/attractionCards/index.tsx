import React from 'react';
import AttractionContent from './attractionContent';
import Image from '../image';
import {
	StyledCardRow,
	Card,
	CardBG,
	CardTitle,
	IndicatorTriangle,
	ContentWrapper,
	ViewMoreButton,
	newRulesCss,
} from './elements';
import { CLOSE, CHEVRON } from 'Assets/commonSvgs';

const ActiveCardContext = React.createContext(null);

const CardRow: React.FC<{ data: any[] }> = ({ data }) => {
	const { activeCard, setActiveCard } = React.useContext(ActiveCardContext);
	return (
		<>
			<StyledCardRow>
				{data.map((card, index) => {
					const imageUrl = card.fields.Gallery
						? card.fields.Gallery[0]?.url
						: '';
					const newRules = card.fields['Restrictions'];
					return (
						<Card
							key={index}
							onClick={() => {
								setActiveCard(card.index);
							}}
						>
							<CardBG />
							{newRules && (
								<span
									css={newRulesCss}
									role='img'
									aria-label='New rules announcement'
								>
									📣 NEW RULES
								</span>
							)}
							<Image
								url={imageUrl}
								alt={card.fields.Attractions}
								height={206}
							/>
							<CardTitle>{card.fields.Attractions}</CardTitle>
							{card.index === activeCard && <IndicatorTriangle />}
						</Card>
					);
				})}
			</StyledCardRow>
			{data.map((card) => {
				const whyVisit = card.fields['Why Visit'];
				const newRules = card.fields['Restrictions'];
				const tgid = card.fields['TGID'];
				const reopeningDate = card.fields['Reopening Date'];
				const safetyMeasures = card.fields['Safety Measures'];
				if (card.index === activeCard) {
					return (
						<ContentWrapper>
							<span
								css={`
									float: right;
									cursor: pointer;
								`}
								onClick={() => {
									setActiveCard(null);
								}}
							>
								{CLOSE}
							</span>
							<div
								css={`
									font-family: Graphik;
									font-weight: 500;
									font-size: 24px;
									line-height: 26px;
								`}
							>
								{card.fields['Attractions']}
							</div>
							<div
								css={`
									font-size: 16px;
									line-height: 26px;
									color: #888888;
									margin-bottom: 24px;
								`}
							>
								{card.fields['Primary City']} •{' '}
								{card.fields['Sub-Category']}
							</div>
							<AttractionContent
								reopeningDate={reopeningDate}
								safetyMeasures={safetyMeasures}
								newRules={newRules}
								whyVisit={whyVisit}
								tgid={tgid}
								ctaText='Tickets Available'
							/>
						</ContentWrapper>
					);
				}
			})}
		</>
	);
};

const AttractionCards = ({ isMobile, attractions }) => {
	const [activeCard, setActiveCard] = React.useState(null);
	const [noOfCardsVisible, setNoOfCardsVisible] = React.useState(8);
	const noOfCardColumns = isMobile ? 2 : 4;
	const attractionRows = [];
	const data = attractions.map((item, index) => ({ ...item, index }));
	for (let i = 0; i < data.length; i = i + noOfCardColumns) {
		if (noOfCardColumns === 2) {
			attractionRows.push([data[i], data[i + 1]].filter((x) => x));
		} else
			attractionRows.push(
				[data[i], data[i + 1], data[i + 2], data[i + 3]].filter(
					(x) => x,
				),
			);
	}
	const cardRows = attractionRows.map((rowData, index) => {
		return <CardRow key={index} data={rowData} />;
	});
	if (data.length === 0) return <p>No attractions found.</p>;
	return (
		<ActiveCardContext.Provider value={{ activeCard, setActiveCard }}>
			{cardRows.slice(0, noOfCardsVisible / 4)}
			<div
				css={`
					display: flex;
					justify-content: center;
				`}
			>
				{data.length > noOfCardsVisible && (
					<ViewMoreButton
						onClick={() => {
							setNoOfCardsVisible((c) => c + noOfCardColumns * 2);
						}}
					>
						View More ({data.length - noOfCardsVisible})
						<CHEVRON />
					</ViewMoreButton>
				)}
			</div>
		</ActiveCardContext.Provider>
	);
};

export default AttractionCards;
