# React Native Practice

Два самостоятельных учебных приложения по подборке [«25 понятных туториалов для изучения React Native»](https://proglib.io/p/react-native-tutorials).

## Обзор руководства

- Основы: компоненты React Native, состояние и единый код для Android/iOS, отладка.
- Производительность: сокращение лишних перерисовок, выбор списков и оценка FPS.
- Анимация: Animated, жесты, эффекты прокрутки.
- Практика: приложения с навигацией, локальным состоянием, Redux и внешними API.

## Выбранные статьи

1. [Ali Alaa — How I Created a Simple Game with Expo, React Native & Redux](https://codeburst.io/how-i-created-a-simple-game-with-expo-react-native-redux-cf4f0580f7f3). Реакция на случайные цели, счёт, таймер и ограничения игры.
2. [Ahmed Mahmoud — ToDo App with React Native](https://codeburst.io/todo-app-with-react-native-f889e97e398e). Список задач и операции с его состоянием. Выбрана вместо примера с Hasura, поскольку в задании разрешено заменить статью более простой из той же подборки.

Оба проекта адаптированы под современный Expo, без платных API. Инструкции, источники и скриншоты находятся в папках приложений.

## Приложения

- [Animal Rescue](game/) — мини-игра с Redux: ловим животных, избегаем панд.
- [My Tasks](todo/) — список задач с сохранением, удалением и отметками выполнения.

Оба приложения успешно экспортированы для Android и проверены в Chromium на мобильном размере 390×844. Запуск на физическом телефоне не проверялся.

| Animal Rescue | My Tasks |
| --- | --- |
| ![Игра](game/screenshots/02-play.png) | ![Список задач](todo/screenshots/02-task-list.png) |
