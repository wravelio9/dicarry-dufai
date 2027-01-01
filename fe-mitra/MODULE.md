# Module 1: React Native by building a stall menu

You will build one screen: a food stall's menu where tapping an item marks it sold out. It is a small version of requirement M-03 in [the PRD](../docs/PRD.md).

Type the code yourself. For each step: try it, open the hint only when stuck, run the check, then answer the question out loud without looking.

## Setup

You need Node.js and an Android phone on the same Wi-Fi as your computer.

```bash
cd frontend
npx create-expo-app@latest practice --template blank-typescript
cd practice
npx expo start
```

Install **Expo Go** from the Play Store and scan the QR code in the terminal. You should see "Open up App.tsx to start working on your app!".

If Expo Go says the project's SDK version does not match, install it from <https://expo.dev/go> instead.

All your work goes in `App.tsx`. Saving the file reloads the phone.

## Step 1: Views and text

React Native has no HTML. You import building blocks from `react-native`.

| On the web | In React Native |
|---|---|
| `div` | `View` |
| `p`, `span` | `Text` |
| `button` | `Pressable` |
| CSS file | `StyleSheet.create` |

**Do:** Replace the message with your stall's name, and add a second line under it.

**Check:** Both lines show on the phone. Then put a bare word directly inside a `View`, read the error, and undo it.

**Question:** Where is text allowed to live?

## Step 2: One menu row

**Do:**

1. Define a type `MenuItem` with `id`, `name`, `price` (a whole number of rupiah) and `soldOut`.
2. Write a component `MenuRow` that takes one `item` and shows its name and price as `Rp15.000`.
3. Render it once with a made-up item.

<details><summary>Hint</summary>

A component is a function that receives props: `function MenuRow({ item }: { item: MenuItem })`. For the price, try `item.price.toLocaleString('id-ID')`.

</details>

**Check:** One row shows the right name and price.

**Question:** What is the difference between a prop and a variable inside the component?

## Step 3: The whole list

**Do:** Make an array of at least 15 items and show them with `FlatList`.

<details><summary>Hint</summary>

`FlatList` needs `data`, `renderItem` and `keyExtractor`. `renderItem` receives an object, and your item is its `item` field.

</details>

**Check:** You can scroll to the last item.

**Question:** `FlatList` and `array.map` both draw a list. Why does the difference matter on a cheap phone?

## Step 4: Style it

Styles are JavaScript objects. Sizes have no `px`. Layout uses flexbox, and the default direction is **column**, not row.

**Do:**

1. Put name on the left and price on the right.
2. Use the project colors: text `#1D1F24`, price `#5A6070`, background `#F3F5F9`, cards `#FFFFFF`.
3. Use text size 18, card corners 14, screen edges 16, and rows at least 48 tall.
4. Keep the title clear of the status bar. Run `npx expo install react-native-safe-area-context`.

<details><summary>Hint</summary>

On the row: `flexDirection: 'row'` and `justifyContent: 'space-between'`. For the status bar, wrap the app in `SafeAreaProvider` and use `SafeAreaView` from that package as the outer view. `SafeAreaView` needs `flex: 1`.

</details>

**Check:** Nothing hides under the status bar, and long names do not push the price off the screen.

**Question:** What does `flex: 1` do?

## Step 5: Tap to mark sold out

**Do:**

1. Keep the items in `useState`.
2. Make each row a `Pressable` that flips that item's `soldOut`.
3. Show the word **Habis** on sold-out items. Color alone is not enough (see [the design doc](../docs/design%20(2).md)).

<details><summary>Hint</summary>

Give `MenuRow` an `onPress` prop. To update, build a new array with `map`, and for the matching `id` return `{ ...item, soldOut: !item.soldOut }`. Do not change the old object.

</details>

**Check:** Tap an item, scroll to the bottom and back. It still says Habis. Tap again and the word goes away.

**Question:** Why does nothing happen on screen if you only write `item.soldOut = true`?

## Challenge (no hints)

Show "3 menu habis" above the list, with the right number. Do it without a second `useState`.

## When you are done

Send `App.tsx` for review. Ideas for Module 2: add a menu item with `TextInput`, move between screens with navigation, or keep the menu after closing the app.
