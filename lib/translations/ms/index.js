// Bahasa Melayu dictionary, split by app area. Keys are the exact English text passed
// to t(); values are the Malay text. Register every new file here.
import common from './common';
import converter from './converter';
import learn from './learn';
import quiz from './quiz';
import progress from './progress';

export default {
  ...common,
  ...converter,
  ...learn,
  ...quiz,
  ...progress,
};
