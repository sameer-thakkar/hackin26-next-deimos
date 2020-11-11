/* Node Dependencies */
import React from 'react';
import AceEditor from 'react-ace';
import 'ace-builds/src-noconflict/mode-javascript';
import 'ace-builds/src-noconflict/theme-tomorrow';

const CodeEditor = props => {
	const { biLinkObj, setBiLinkObj, className, onLoad } = props;
	return (
		<AceEditor
			className={className}
			height={'59.7vh'}
			width={'100%'}
			placeholder='Enter code here...'
			mode='javascript'
			theme='tomorrow'
			name='aceEditorId'
			showPrintMargin={false}
			showGutter={true}
			onLoad={onLoad}
			highlightActiveLine={true}
			value={biLinkObj}
			onChange={setBiLinkObj}
			setOptions={{
				enableBasicAutocompletion: false,
				enableLiveAutocompletion: false,
				enableSnippets: false,
				showLineNumbers: true,
				tabSize: 2,
			}}
		/>
	);
};

export default CodeEditor;
