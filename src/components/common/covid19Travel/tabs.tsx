import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

/**
 * TODO: Move this component to Aer
 */

const StyledTabs = styled.div<{ noOfTabs: number }>`
	display: grid;
	grid-column-gap: 80px;
	grid-auto-flow: column;
	justify-content: space-between;
	margin-bottom: 16px;
	border-bottom: 1px solid #ebebeb;
	justify-content: flex-start;
	overflow-x: auto;
	@media (max-width: 768px) {
		grid-template-columns: repeat(
			${({ noOfTabs }) => noOfTabs},
			max-content
		);
		grid-column-gap: 40px;
		border: none;
	}
`;

const Tab = styled.div<{ active: boolean }>`
	font-weight: 600;
	padding-bottom: 16px;
	color: #444444;
	font-family: Graphik;
	font-weight: 600;
	font-size: 16px;
	line-height: 24px;
	cursor: pointer;
	width: max-content;
	${({ active }) =>
		active &&
		css`
			border-bottom: 3px solid #8000ff;
			border-radius: 1px;
			color: #8000ff;
			@media (max-width: 768px) {
				border-bottom: none;
			}
		`}
	@media (max-width: 768px) {
		padding-bottom: 8px;
		font-weight: 500;
	}
`;

export const TabPane: React.FC<React.PropsWithChildren<{ name: string }>> = ({
	children,
}) => {
	return <>{children}</>;
};

class Tabs extends React.Component<
	{ children: React.ReactNode },
	{ activeTab: number }
> {
	state = {
		activeTab: 0,
	};

	render() {
		const { activeTab } = this.state;
		const children = [this.props.children].flat().filter(x => x);
		return (
			<div
				css={`
					overflow: hidden;
				`}
			>
				<StyledTabs noOfTabs={children.length}>
					{children.map((child: any, index) => (
						// @ts-expect-error TS(2769): No overload matches this call.
						<Tab
							key={index}
							{...(activeTab === index && {
								active: true,
							})}
							onClick={() => {
								this.setState({ activeTab: index });
							}}
						>
							{child.props.name}
						</Tab>
					))}
				</StyledTabs>
				<div>{children[activeTab]}</div>
			</div>
		);
	}
}
export default Tabs;
