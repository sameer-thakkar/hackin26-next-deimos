/* eslint-disable indent,indent */
import { notify } from 'Components/common/notify';

export const copyTextToClipboard = (text: any, successText: any) => {
	try {
		const textArea = document.createElement('textarea');
		textArea.style.position = 'fixed';
		// @ts-expect-error TS(2322): Type 'number' is not assignable to type 'string'.
		textArea.style.top = 0;
		// @ts-expect-error TS(2322): Type 'number' is not assignable to type 'string'.
		textArea.style.left = 0;
		textArea.style.width = '2em';
		textArea.style.height = '2em';
		// @ts-expect-error TS(2322): Type 'number' is not assignable to type 'string'.
		textArea.style.padding = 0;
		textArea.style.border = 'none';
		textArea.style.outline = 'none';
		textArea.style.boxShadow = 'none';
		textArea.style.background = 'transparent';
		textArea.value = text;
		document.body.appendChild(textArea);

		if (navigator.userAgent.match(/(iPod|iPhone|iPad)/)) {
			const editable = textArea.contentEditable;
			const readOnly = textArea.readOnly;

			// @ts-expect-error TS(2322): Type 'boolean' is not assignable to type 'string'.
			textArea.contentEditable = true;
			textArea.readOnly = false;

			const range = document.createRange();
			range.selectNodeContents(textArea);

			const selection = window.getSelection();
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			selection.removeAllRanges();
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			selection.addRange(range);

			textArea.setSelectionRange(0, 999999);
			textArea.contentEditable = editable;
			textArea.readOnly = readOnly;
		} else {
			textArea.select();
		}

		document.execCommand('copy');
		document.body.removeChild(textArea);
		notify.show({
			text: successText || 'Copied!',
			type: 'success',
			timeout: 2000,
		});
	} catch (err) {
		notify.show({
			text: 'Error in copying!',
			type: 'error',
			timeout: 2000,
		});
	}
};
