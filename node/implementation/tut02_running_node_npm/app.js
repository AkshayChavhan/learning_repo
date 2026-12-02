// tut02 — a tiny app that uses an installed npm package.
import dayjs from 'dayjs';

const today = dayjs('2026-12-02');
console.log('Today      :', today.format('dddd, D MMMM YYYY'));
console.log('In 30 days :', today.add(30, 'day').format('D MMM YYYY'));
console.log('Node       :', process.version);
