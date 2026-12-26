import {
  ParseFilePipe,
  FileTypeValidator,
  MaxFileSizeValidator,
} from '@nestjs/common';

export const profileImageValidation = () =>
  new ParseFilePipe({
    fileIsRequired: true,
    validators: [
      new FileTypeValidator({
  fileType: /^image\/(jpeg|png|webp)$/,
  skipMagicNumbersValidation: true,
}),
      new MaxFileSizeValidator({
        maxSize: 2 * 1024 * 1024,
      }),
    ],
  });