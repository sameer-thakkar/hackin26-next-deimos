import React from 'react';

type Props = {
	symbolID?: string;
	width?: string;
	title?: string;
	content?: string;
};

class SplitDescription extends React.PureComponent<Props> {
	constructor(props: any, context: any) {
		super(props, context);
	}

	render() {
		const divStyle = {
			width: `${this.props.width}%`,
		};
		return (
			<div className='split-component-wrapper' style={divStyle}>
				{(this.props as any).icon ?? null}
				<h4 className='split-component-title'>{this.props.title}</h4>
				<p className='split-component-content'>{this.props.content}</p>
			</div>
		);
	}
}

export default SplitDescription;
