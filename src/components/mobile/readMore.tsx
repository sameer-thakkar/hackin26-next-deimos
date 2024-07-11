import React from 'react';

/* Const */
import { strings } from 'Constants/strings';

/* Comp */
import LSpan from '../common/localizedTags/localizedSpan';

type OwnProps = {
	lineClamp?: number;
	shouldLineClamp?: boolean;
	children: React.ReactNode;
};

type State = any;

type Props = OwnProps & typeof ReadMore.defaultProps;

class ReadMore extends React.PureComponent<Props, State> {
	static defaultProps = {
		lineClamp: 3,
		width: 200,
	};

	// @ts-expect-error TS(2370): A rest parameter must be of an array type.
	constructor(...args: Props) {
		// @ts-expect-error TS(2556): A spread argument must either have a tuple type or... Remove this comment to see the full error message
		super(...args);
		this.state = {
			readMore: false,
		};
	}

	readMore = (e: any) => {
		e.stopPropagation();
		this.setState({
			readMore: true,
		});
	};

	render() {
		const { readMore } = this.state;
		const { children, lineClamp, shouldLineClamp } = this.props;
		const className = `read-more-text line-clamp-${lineClamp} ${
			!shouldLineClamp || readMore ? 'show-full' : ''
		}`;
		return (
			<div className='read-more-wrapper'>
				<div
					className={className}
					ref={node => {
						(this as any).readMoreWrapper = node;
					}}
				>
					{children}
				</div>
				{shouldLineClamp && !readMore ? (
					<div className='read-more-button-wrapper'>
						<LSpan
							className='read-more-button'
							onClick={this.readMore}
						>
							{strings.PPRM_READ_MORE}
						</LSpan>
					</div>
				) : null}
			</div>
		);
	}
}

export default ReadMore;
