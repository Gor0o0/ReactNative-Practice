# My Tasks

Небольшой учебный ToDo-список на React Native. Независимая реализация по туториалу [Ahmed Mahmoud — ToDo App with React Native](https://codeburst.io/todo-app-with-react-native-f889e97e398e) из [подборки уроков Proglib](https://proglib.io/p/react-native-tutorials). [Пример автора статьи](https://github.com/ahmedam55/TodoList-React-Native) использует FlatList, TextInput и сохранение задач на устройстве. Вместо устаревшего интерфейса AsyncStorage в примере здесь используется Expo FileSystem на телефоне и localStorage в веб-версии.

## Что работает

- Добавление непустых задач кнопкой или клавишей Enter.
- Отметка задачи как выполненной и обратное переключение.
- Удаление отдельных задач.
- Подсчёт оставшихся и выполненных задач.
- Сохранение списка локально между запусками.
- Общие компоненты React Native для Android, iOS и web.

## Запуск

Нужны Node.js (современная LTS-версия) и Expo Go с поддержкой SDK 58.

```bash
npm ci
npm start
```

На телефоне откройте QR-код в Expo Go. Альтернативный запуск на эмуляторе Android: `npm run android`. Запуск в браузере: `npm run web`.

## Проверка

Экспорт веб-версии и запуск через сервер Expo выполнены. Playwright проверил в Chromium на размере 390×844: пустой список и отклонение строки из пробелов, добавление трёх задач, выполнение и отмену выполнения, удаление, добавление по Enter, восстановление списка после перезагрузок. Ошибок JavaScript при проверке не было.

Команды повторной проверки:

```bash
npx expo export --platform web
npx expo serve --port 8192
```

В другом терминале (опционально; требуется Python и Playwright):

```bash
pip install playwright
python -m playwright install chromium
python tests/web_smoke.py
```

Скриншоты сделаны в реально запущенном приложении:

![Пустой список](screenshots/01-empty.png)
![Список задач](screenshots/02-task-list.png)
![Список после удаления и добавления](screenshots/03-updated.png)

Экспорт Android-бандла Expo также завершился успешно. Проверку на физическом Android/iOS-устройстве не проводил.
