export function generatePassword(length = 6): string {
  const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const digits = '0123456789';
  const chars = letters + digits;

  let result = '';

  // гарантируем хотя бы одну букву и одну цифру
  result += letters[Math.floor(Math.random() * letters.length)];
  result += digits[Math.floor(Math.random() * digits.length)];

  for (let i = result.length; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }

  // перемешиваем
  return result
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('');
}