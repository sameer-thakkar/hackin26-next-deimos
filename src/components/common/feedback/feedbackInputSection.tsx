import type { Dispatch, SetStateAction } from 'react';
import React from 'react';
import Image from 'next/image';

import FeedbackClose from 'Assets/svg/feedback/feedbackClose';

import { removeImage } from 'Utils/feedbackUtils';

import {
	closeButton,
	previewContainer,
	previewImage,
	previewImageContainer,
} from './style';

type TImagePreview = {
	files: File[];
	setFiles: Dispatch<SetStateAction<File[]>>;
};
const ImagePreview = ({ files, setFiles }: TImagePreview) => {
	return (
		<div className={previewContainer}>
			{files?.length > 0 &&
				files?.map((file, index) => {
					return (
						<div
							key={`${file.name}_${index}`}
							className={previewImageContainer}
						>
							<Image
								src={URL.createObjectURL(file)}
								alt={file.name}
								objectFit='cover'
								layout='fill'
								className={previewImage}
							/>
							<button
								id='closeButton'
								onClick={() => {
									removeImage(index, files, setFiles);
								}}
								className={closeButton}
							>
								<FeedbackClose />
							</button>
						</div>
					);
				})}
		</div>
	);
};
export default ImagePreview;
