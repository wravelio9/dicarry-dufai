import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { BackHeader } from '@/components/back-header';
import { BarChart } from '@/components/bar-chart';
import { Icon } from '@/components/icon';
import { Enter } from '@/components/motion';
import { Page } from '@/components/page';
import { ask, type Answer } from '@/report/assistant';
import { MenuPhoto } from '@/stock/parts';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.assistant;

export default function AskScreen() {
  const [chat, setChat] = useState<{ question: string; answer: Answer }[]>([]);
  const [text, setText] = useState('');
  const [noMic, setNoMic] = useState(false);

  const send = (question: string) => {
    if (question.trim() === '') return;
    setChat([...chat, { question: question.trim(), answer: ask(question) }]);
    setText('');
    setNoMic(false);
  };
  const suggestions = t.suggestions.filter((s) => !chat.some((c) => c.question === s));
  const typing = text.trim() !== '';

  return (
    <Page
      followEnd
      footer={
        <>
          {suggestions.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.chips} contentContainerStyle={styles.chipRow}>
              {suggestions.map((s) => (
                <Pressable key={s} accessibilityRole="button" onPress={() => send(s)} style={styles.chip}>
                  <Text style={styles.chipText}>{s}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
          {noMic && <Text accessibilityLiveRegion="polite" style={styles.small}>{t.noMic}</Text>}
          <View style={styles.inputRow}>
            <TextInput
              accessibilityLabel={t.placeholder}
              placeholder={t.placeholder}
              placeholderTextColor={colors.muted}
              maxLength={200}
              returnKeyType="send"
              submitBehavior="submit"
              value={text}
              onChangeText={setText}
              onSubmitEditing={() => send(text)}
              style={styles.input}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={typing ? t.send : t.mic}
              onPress={() => (typing ? send(text) : setNoMic(true))}
              style={styles.send}>
              <Icon name={typing ? 'arrow-up' : 'mic'} color={colors.card} />
            </Pressable>
          </View>
        </>
      }>
      <BackHeader title={t.title} onBack={() => router.back()} />
      {chat.length === 0 && <Text style={styles.intro}>{t.intro}</Text>}
      {chat.map(({ question, answer }, n) => (
        <Enter key={n} y={16} style={styles.exchange}>
          <View style={styles.question}><Text style={styles.questionText}>{question}</Text></View>
          <View accessibilityLiveRegion="polite" style={styles.answer}>
            <View style={styles.row}>
              <Icon name="sparkles" size={16} color={colors.green} />
              <Text style={styles.assistant}>{t.name}</Text>
            </View>
            {answer.menu && (
              <View style={styles.row}>
                <MenuPhoto menu={answer.menu.menu} />
                <View>
                  <Text style={styles.menu}>{answer.menu.menu.name}</Text>
                  <Text style={styles.small}>{t.sold(answer.menu.qty, answer.menu.menu.unit)}</Text>
                </View>
              </View>
            )}
            {answer.text && <Text style={styles.text}>{answer.text}</Text>}
            {answer.bars && <BarChart bars={answer.bars} height={52} />}
            {answer.period && (
              <View style={styles.row}>
                <Icon name="table-2" size={13} color={colors.muted} />
                <Text style={styles.small}>{answer.period}</Text>
              </View>
            )}
          </View>
        </Enter>
      ))}
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  intro: { paddingVertical: 32, textAlign: 'center', fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.muted },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  text: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.text },
  menu: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 19, color: colors.text },
  exchange: { gap: 12 },
  question: { alignSelf: 'flex-end', maxWidth: '85%', paddingHorizontal: 14, paddingVertical: 11, borderRadius: 16, backgroundColor: colors.green },
  questionText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.card },
  answer: { alignSelf: 'flex-start', width: '85%', gap: 9, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  assistant: { fontFamily: fonts.bold, fontSize: 12, color: colors.green },
  chips: { flexGrow: 0, marginHorizontal: -14 },
  chipRow: { gap: 8, paddingHorizontal: 14 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  chipText: { fontFamily: fonts.bold, fontSize: 12, color: colors.text },
  inputRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 5, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  input: { flex: 1, minHeight: 50, fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  send: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green },
});
