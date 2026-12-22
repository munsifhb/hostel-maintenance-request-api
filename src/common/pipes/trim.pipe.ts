import { Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class TrimPipe implements PipeTransform {
  transform(value: unknown) {

 if (
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value)
) {

    const entries = Object.entries(value);

const trimmedEntries = entries.map(([key, value]) => {

        if (typeof value === 'string') {
        return [key , value.trim()]
    }

    return [key, value]
  
});

return Object.fromEntries(trimmedEntries);
  
}



    return value

 

  }
}