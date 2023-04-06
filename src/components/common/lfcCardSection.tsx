import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import LfcTitleTextCombo from 'Components/common/lfcTitleTextCombo';

import { checkIfSaudiGrandPrixProduct } from 'Utils/bookingFlowUtils';

import TYPE_LABELS from 'Static/typography/labels';

const CardGrid = styled.div`
	display: flex;

	@media (max-width: 768px) {
		overflow: scroll;
		padding-bottom: 4rem;
	}
`;

const CardSectionWrapper = styled.div`
	display: flex;
	width: 100%;

	.card-content {
		display: grid;
		position: relative;
		align-content: start;
		background: rgb(255, 255, 255);
		box-shadow: rgb(0 0 0 / 7%) 0px 12px 20px;
		border: 1px solid rgb(240, 240, 240);
		border-radius: 8px;
		overflow: hidden;
		grid-template-columns: 100%;
		text-decoration: none;
		height: 100%;
		width: 100%;
		margin-right: 2.4rem;
	}

	.card-content-section {
		padding: 1.6rem 1.6rem 2.4rem;
	}

	h3 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};

		&.section-heading {
			margin-bottom: 1.6rem;
		}

		&.section-spacing {
			margin-top: 2rem;
		}
	}

	h4 {
		font-style: italic;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
		margin-bottom: 1.2rem;

		&.subsection-heading {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
			margin-top: 1.2rem;
		}

		&.info {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)};
			margin-top: 1.2rem;
		}
	}

	li {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		list-style-type: disc;
		margin-left: 1.6rem;
		margin-top: 0.8rem;
	}

	@media (max-width: 768px) {
		width: max-content;
		flex-shrink: 0;
	}
`;

type CardSectionProps = {
	id: string;
	lang?: string;
};

const LfcCardSection: React.FC<CardSectionProps> = ({ id, lang }) => {
	const isSaudiGP = checkIfSaudiGrandPrixProduct(id);
	const bahrainGPTitle =
		lang === 'ar'
			? 'تقويم سباق جائزة البحرين الكبرى 2023'
			: 'Bahrain GP 2023 Schedule';
	const saudiGPTitle =
		lang === 'ar'
			? 'جدول سباق جائزة السعودية الكبرى 2023'
			: 'Saudi Arabia GP 2023 Schedule';
	const title = isSaudiGP ? saudiGPTitle : bahrainGPTitle;
	const desc =
		lang === 'ar'
			? 'جميع الأوقات المذكورة هي حسب توقيت السباق.'
			: 'All timings mentioned are according to track time.';

	const EntrySection = (
		<LfcTitleTextCombo>
			<h2>{title}</h2>
			<p>{desc}</p>
		</LfcTitleTextCombo>
	);

	const getSaudiGPEnglishContent = () => (
		<>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>Day 1 - Friday</h3>
					<h4>
						<em>17th March</em>
					</h4>
					<h3 className='section-heading'>FP1 &amp; FP2&nbsp;</h3>
					<h4 className='subsection-heading'>Free Practice 1 </h4>
					<ul>
						<li>16:30-17:30</li>
					</ul>
					<h4 className='subsection-heading'>Free Practice 2 </h4>
					<ul>
						<li>20:00-21:00</li>
					</ul>
				</div>
			</div>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>Day 2 - Saturday</h3>
					<h4>
						<em>18th March</em>
					</h4>
					<h3 className='section-heading'>FP3 &amp; Qualifying </h3>
					<h4 className='subsection-heading'>Free Practice 3 </h4>
					<ul>
						<li>16:30-17:30</li>
					</ul>
					<h4 className='subsection-heading'>Qualifying </h4>
					<ul>
						<li>20:00-21:00</li>
					</ul>
					<p></p>
				</div>
			</div>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>Day 3 - Sunday</h3>
					<h4>
						<em>19th March</em>
					</h4>
					<h3>Drivers' Parade</h3>
					<ul>
						<li>Don't miss the Drivers' parade before the race</li>
					</ul>
					<h3 className='section-spacing'>Race Day</h3>
					<ul>
						<li>20:00-22:00</li>
					</ul>
				</div>
			</div>
		</>
	);

	const getSaudiGPArabicContent = () => (
		<>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>اليوم الأول - الجمعة</h3>
					<h4>
						<em>17 مارس</em>
					</h4>
					<h3 className='section-heading'>
						التدريب المجاني الأول والثاني
					</h3>
					<h4 className='subsection-heading'>
						التدريب المجاني الأول
					</h4>
					<ul>
						<li>16:30-17:30</li>
					</ul>
					<h4 className='subsection-heading'>
						التدريب المجاني الثاني
					</h4>
					<ul>
						<li>20:00-21:00</li>
					</ul>
				</div>
			</div>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>اليوم الثاني - السبت</h3>
					<h4>
						<em>18 مارس</em>
					</h4>
					<h3 className='section-heading'>
						التدريب المجاني الثالث والتأهيل
					</h3>
					<h4 className='subsection-heading'>
						التدريب المجاني الثالث
					</h4>
					<ul>
						<li>16:30-17:30</li>
					</ul>
					<h4 className='subsection-heading'>التأهيل</h4>
					<ul>
						<li>20:00-21:00</li>
					</ul>
					<p></p>
				</div>
			</div>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>اليوم الثالث - الأحد</h3>
					<h4>
						<em>19 مارس</em>
					</h4>
					<ul>
						<li>لا تفوتوا استعراض السائقين قبل السباق</li>
					</ul>
					<h3 className='section-spacing'>يوم السباق</h3>
					<ul>
						<li>20:00-22:00</li>
					</ul>
				</div>
			</div>
		</>
	);

	const getBahrainGPEnglishContent = () => (
		<>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>Day 1 - Friday</h3>
					<h4>
						<em>3rd March </em>
					</h4>
					<h3 className='section-heading'>FP1 &amp; FP2&nbsp;</h3>
					<h4 className='subsection-heading'>Free Practice 1 </h4>
					<ul>
						<li>14:30-15:30</li>
					</ul>
					<h4 className='subsection-heading'>Free Practice 2 </h4>
					<ul>
						<li>18:00-19:00</li>
					</ul>
					<h4 className='info'>
						<em>
							<strong>Concerts</strong>: DJ Snake will be
							performing on Friday night, 3 March.
						</em>
					</h4>
				</div>
			</div>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>Day 2 - Saturday</h3>
					<h4>
						<em>4th March </em>
					</h4>
					<h3 className='section-heading'>FP3 &amp; Qualifying </h3>
					<h4 className='subsection-heading'>Free Practice 3 </h4>
					<ul>
						<li>14:30-15:30</li>
					</ul>
					<h4 className='subsection-heading'>Qualifying </h4>
					<ul>
						<li>
							18:00-19:00
							<br />
						</li>
					</ul>
					<p></p>
				</div>
			</div>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>Day 3 - Sunday</h3>
					<h4>
						<em>5th March </em>
					</h4>
					<h3>Drivers' Parade</h3>
					<ul>
						<li>16:00-16:30</li>
					</ul>
					<h3 className='section-spacing'>Race Day</h3>
					<ul>
						<li>18:00-20:00</li>
					</ul>
				</div>
			</div>
		</>
	);

	const getBahrainGPArabicContent = () => (
		<>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>اليوم الأول - الجمعة</h3>
					<h4>
						<em>3 مارس</em>
					</h4>
					<h3 className='section-heading'>
						التدريب المجاني الأول والثاني
					</h3>
					<h4 className='subsection-heading'>
						التدريب المجاني الأول
					</h4>
					<ul>
						<li>14:30-15:30</li>
					</ul>
					<h4 className='subsection-heading'>
						التدريب المجاني الثاني
					</h4>
					<ul>
						<li>18:00-19:00</li>
					</ul>
				</div>
			</div>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>اليوم الثاني - السبت</h3>
					<h4>
						<em>4 مارس</em>
					</h4>
					<h3 className='section-heading'>
						التدريب المجاني الثالث والتأهيل
					</h3>
					<h4 className='subsection-heading'>
						التدريب المجاني الثالث
					</h4>
					<ul>
						<li>14:30-15:30</li>
					</ul>
					<h4 className='subsection-heading'>السباق التأهيلي</h4>
					<ul>
						<li>
							18:00-19:00
							<br />
						</li>
					</ul>
					<p></p>
				</div>
			</div>
			<div className='card-content'>
				<div className='card-content-section'>
					<h3>اليوم الثالث - الأحد</h3>
					<h4>
						<em>5 مارس</em>
					</h4>
					<h3 className='section-spacing'>يوم السباق</h3>
					<ul>
						<li>18:00-20:00</li>
					</ul>
				</div>
			</div>
		</>
	);

	const getBahrainGPContent =
		lang === 'ar' ? getBahrainGPArabicContent : getBahrainGPEnglishContent;

	const getSaudiGPContent =
		lang === 'ar' ? getSaudiGPArabicContent : getSaudiGPEnglishContent;

	return (
		<>
			{EntrySection}
			<CardGrid>
				<CardSectionWrapper>
					{isSaudiGP ? getSaudiGPContent() : getBahrainGPContent()}
				</CardSectionWrapper>
			</CardGrid>
		</>
	);
};

export default LfcCardSection;
