import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import Icon from '../components/Icon';
import ProfileButton from '../components/ProfileButton';
import { PrimaryButton } from '../components/ui';
import { colors, radius, spacing, typography } from '../theme';
import { EDUCATION_ITEMS, PHOTO_CREDITS } from '../data/content';
import { newId, useAdminMode, useArticles, type Article } from '../store';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Education'>;
type EducationArticle = (typeof EDUCATION_ITEMS)[number];
type DisplayArticle = EducationArticle | Article;

/* Source d’image d’un article : ressource empaquetée ou photo choisie. */
function imageSource(article: DisplayArticle) {
  if ('imageUri' in article && article.imageUri) return { uri: article.imageUri };
  if ('image' in article && article.image) return article.image;
  return undefined;
}

export default function EducationScreen(_props: Props) {
  const [selected, setSelected] = useState<DisplayArticle | null>(null);
  const [articles, setArticles] = useArticles();
  const { isAdmin } = useAdminMode();

  /* Éditeur : editingId null = nouvel article. */
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftTeaser, setDraftTeaser] = useState('');
  const [draftParagraphs, setDraftParagraphs] = useState('');
  const [draftImageUri, setDraftImageUri] = useState('');

  const openEditor = (article?: Article) => {
    setEditingId(article?.id ?? null);
    setDraftTitle(article?.title ?? '');
    setDraftTeaser(article?.teaser ?? '');
    setDraftParagraphs((article?.paragraphs ?? []).join('\n\n'));
    setDraftImageUri(article?.imageUri ?? '');
    setEditorOpen(true);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 10],
      quality: 0.6,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setDraftImageUri(result.assets[0].uri);
    }
  };

  /* Un seul champ pour les paragraphes : chaque paragraphe est séparé du
     suivant par une ligne vide, et le texte est découpé sur les doubles
     retours à la ligne (split('\n\n')) à l’enregistrement. */
  const saveArticle = () => {
    const title = draftTitle.trim();
    const paragraphs = draftParagraphs
      .split('\n\n')
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);
    if (!title || paragraphs.length === 0) return;
    const next: Article = {
      id: editingId ?? newId(),
      title,
      teaser: draftTeaser.trim(),
      paragraphs,
      imageUri: draftImageUri.trim() || undefined,
    };
    setArticles(
      editingId
        ? articles.map((article) => (article.id === editingId ? next : article))
        : [...articles, next]
    );
    setEditorOpen(false);
  };

  const confirmDelete = (article: Article) => {
    Alert.alert(
      'Supprimer l’article',
      `« ${article.title} » sera supprimé définitivement. Continuer ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => setArticles(articles.filter((item) => item.id !== article.id)),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        {selected === null ? (
          <ArticleList
            articles={articles}
            isAdmin={isAdmin}
            onPressArticle={setSelected}
            onNew={() => openEditor()}
            onEdit={openEditor}
            onDelete={confirmDelete}
          />
        ) : (
          <ArticleDetail article={selected} onBack={() => setSelected(null)} />
        )}
      </ScrollView>

      <Modal visible={editorOpen} animationType="slide" transparent={false}>
        <SafeAreaView style={styles.editorSafe} edges={['top', 'bottom']}>
          <ScrollView contentContainerStyle={styles.editorContent} bounces={false}>
            <TouchableOpacity
              style={styles.backButton}
              activeOpacity={0.8}
              onPress={() => setEditorOpen(false)}
            >
              <Icon name="arrow-back" size={18} color={colors.primary} />
              <Text style={styles.backLabel}>
                {editingId ? 'Modifier l’article' : 'Nouvel article'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.editorLabel}>Titre</Text>
            <TextInput
              style={styles.editorInput}
              value={draftTitle}
              onChangeText={setDraftTitle}
              placeholder="Titre de l’article"
              placeholderTextColor={colors.brownSoft}
            />

            <Text style={styles.editorLabel}>Résumé</Text>
            <TextInput
              style={[styles.editorInput, styles.editorInputMultiline]}
              value={draftTeaser}
              onChangeText={setDraftTeaser}
              placeholder="Une phrase pour donner envie de lire l’article"
              placeholderTextColor={colors.brownSoft}
              multiline
            />

            <Text style={styles.editorLabel}>Image de l’article</Text>
            {draftImageUri ? (
              <>
                <View style={styles.editorImageWrapper}>
                  <Image source={{ uri: draftImageUri }} style={styles.editorImage} />
                </View>
                <TouchableOpacity
                  style={styles.editorImageButton}
                  activeOpacity={0.8}
                  onPress={() => setDraftImageUri('')}
                >
                  <Icon name="close-circle" size={16} color={colors.danger} />
                  <Text style={[styles.editorImageButtonText, styles.editorImageRemove]}>
                    Retirer l’image
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={styles.editorImageButton}
                activeOpacity={0.8}
                onPress={pickImage}
              >
                <Icon name="image-outline" size={16} color={colors.primary} />
                <Text style={styles.editorImageButtonText}>Choisir une image</Text>
              </TouchableOpacity>
            )}

            <Text style={styles.editorLabel}>Paragraphes</Text>
            <Text style={styles.editorHint}>
              Un paragraphe par bloc, séparés par une ligne vide.
            </Text>
            <TextInput
              style={[styles.editorInput, styles.editorParagraphs]}
              value={draftParagraphs}
              onChangeText={setDraftParagraphs}
              placeholder={'Premier paragraphe.\n\nDeuxième paragraphe.'}
              placeholderTextColor={colors.brownSoft}
              multiline
              textAlignVertical="top"
            />

            <PrimaryButton
              label="Valider"
              icon="checkmark"
              onPress={saveArticle}
              disabled={!draftTitle.trim() || !draftParagraphs.trim()}
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

/* ---------- Liste des articles ---------- */

function ArticleList({
  articles,
  isAdmin,
  onPressArticle,
  onNew,
  onEdit,
  onDelete,
}: {
  articles: Article[];
  isAdmin: boolean;
  onPressArticle: (article: EducationArticle) => void;
  onNew: () => void;
  onEdit: (article: Article) => void;
  onDelete: (article: Article) => void;
}) {
  /* Un article personnalisé dont l’id existe déjà remplace l’article d’origine. */
  const customIds = new Set(articles.map((article) => article.id));
  const baseItems = EDUCATION_ITEMS.filter((item) => !customIds.has(item.id));

  return (
    <>
      <View style={styles.topRow}>
        <Text style={styles.title} numberOfLines={1}>
          Comprendre la maladie
        </Text>
        <ProfileButton size={36} />
      </View>
      <Text style={styles.subtitle}>
        La drépanocytose expliquée simplement, un article à la fois.
      </Text>

      {baseItems.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={styles.card}
          activeOpacity={0.85}
          onPress={() => onPressArticle(item)}
        >
          {item.image ? (
            <View style={styles.cardImageWrapper}>
              <Image source={item.image} style={styles.cardImage} resizeMode="cover" />
            </View>
          ) : null}
          <View style={styles.cardRow}>
            {item.image ? null : (
              <View style={styles.cardBadge}>
                <Icon name="book" size={20} color={colors.primary} />
              </View>
            )}
            <View style={styles.cardTextBlock}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardTeaser}>{item.teaser}</Text>
            </View>
            <Icon name="chevron-forward" size={16} color={colors.primarySoft} />
          </View>
        </TouchableOpacity>
      ))}

      {isAdmin ? (
        <TouchableOpacity style={styles.newArticleCard} activeOpacity={0.85} onPress={onNew}>
          <View style={styles.newArticleBadge}>
            <Icon name="add" size={22} color={colors.goldDeep} />
          </View>
          <View style={styles.cardTextBlock}>
            <Text style={styles.newArticleTitle}>Nouvel article</Text>
            <Text style={styles.newArticleTeaser}>
              Rédiger un article qui apparaîtra dans cette liste.
            </Text>
          </View>
          <Icon name="chevron-forward" size={16} color={colors.goldDeep} />
        </TouchableOpacity>
      ) : null}

      {articles.map((article) => (
        <View key={article.id} style={styles.card}>
          {imageSource(article) ? (
            <View style={styles.cardImageWrapper}>
              <Image source={imageSource(article)} style={styles.cardImage} resizeMode="cover" />
            </View>
          ) : null}
          <TouchableOpacity
            style={styles.cardRow}
            activeOpacity={0.85}
            onPress={() => onPressArticle(article)}
          >
            {imageSource(article) ? null : (
              <View style={styles.cardBadge}>
                <Icon name="book" size={20} color={colors.primary} />
              </View>
            )}
            <View style={styles.cardTextBlock}>
              <Text style={styles.cardTitle}>{article.title}</Text>
              <Text style={styles.cardTeaser}>{article.teaser}</Text>
            </View>
            <Icon name="chevron-forward" size={16} color={colors.primarySoft} />
          </TouchableOpacity>
          {isAdmin ? (
            <View style={styles.customActions}>
              <TouchableOpacity
                style={styles.customActionButton}
                activeOpacity={0.8}
                onPress={() => onEdit(article)}
              >
                <Icon name="pencil" size={14} color={colors.primary} />
                <Text style={styles.customActionText}>Modifier</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.customActionButton}
                activeOpacity={0.8}
                onPress={() => onDelete(article)}
              >
                <Icon name="trash-outline" size={14} color={colors.danger} />
                <Text style={[styles.customActionText, styles.customActionDelete]}>
                  Supprimer
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      ))}

      <View style={styles.creditsFooter}>
        <Text style={styles.creditsTitle}>Crédits photo</Text>
        {PHOTO_CREDITS.map((credit) => (
          <Text key={credit} style={styles.creditLine}>
            {credit}
          </Text>
        ))}
      </View>
    </>
  );
}

/* ---------- Détail d’un article ---------- */

function ArticleDetail({
  article,
  onBack,
}: {
  article: DisplayArticle;
  onBack: () => void;
}) {
  return (
    <>
      <TouchableOpacity style={styles.backButton} activeOpacity={0.8} onPress={onBack}>
        <Icon name="arrow-back" size={18} color={colors.primary} />
        <Text style={styles.backLabel}>Tous les articles</Text>
      </TouchableOpacity>

      <Text style={styles.detailTitle}>{article.title}</Text>

      {imageSource(article) ? (
        <View style={styles.detailImageWrapper}>
          <Image source={imageSource(article)} style={styles.detailImage} resizeMode="cover" />
        </View>
      ) : null}

      <View style={styles.detailCard}>
        {article.paragraphs.map((paragraph) => (
          <Text key={paragraph} style={styles.paragraph}>
            {paragraph}
          </Text>
        ))}
      </View>

      <View style={styles.reflexeCard}>
        <View style={styles.reflexeHeader}>
          <Icon name="bulb" size={18} color={colors.goldDeep} />
          <Text style={styles.reflexeTitle}>Le réflexe à retenir</Text>
        </View>
        <Text style={styles.reflexeText}>{article.teaser}</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.m },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 24, fontWeight: '800', color: colors.brown, flex: 1 },
  subtitle: { ...typography.body, fontStyle: 'italic' },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  cardImageWrapper: {
    height: 150,
    borderRadius: radius.m,
    overflow: 'hidden',
    backgroundColor: colors.primarySoftest,
  },
  cardImage: { width: '100%', height: '100%' },
  cardBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.round,
    backgroundColor: colors.primarySoftest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  cardTextBlock: { flex: 1, flexShrink: 1, gap: 2 },
  cardTitle: { ...typography.heading, fontSize: 16 },
  cardTeaser: { ...typography.small, lineHeight: 19 },
  newArticleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.goldLight,
    borderRadius: radius.l,
    borderWidth: 1.5,
    borderColor: colors.gold,
    borderStyle: 'dashed',
    padding: spacing.m,
  },
  newArticleBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.round,
    backgroundColor: colors.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newArticleTitle: { ...typography.heading, fontSize: 16, color: colors.goldDeep },
  newArticleTeaser: { ...typography.small, lineHeight: 19 },
  customActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.s,
    borderTopWidth: 1,
    borderTopColor: colors.primarySoftest,
    paddingTop: spacing.s,
  },
  customActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.round,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  customActionText: { ...typography.small, color: colors.primary, fontWeight: '700' },
  customActionDelete: { color: colors.danger },
  creditsFooter: { gap: 2, marginTop: spacing.s },
  creditsTitle: { ...typography.small, fontWeight: '700', marginBottom: spacing.xs },
  creditLine: { ...typography.small, lineHeight: 18 },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.round,
    paddingVertical: 6,
    paddingRight: 14,
    paddingLeft: 10,
  },
  backLabel: { ...typography.small, color: colors.primary, fontWeight: '700' },
  detailTitle: { ...typography.title, fontSize: 22 },
  detailImageWrapper: {
    height: 200,
    borderRadius: radius.m,
    overflow: 'hidden',
    backgroundColor: colors.primarySoftest,
  },
  detailImage: { width: '100%', height: '100%' },
  detailCard: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.m,
  },
  paragraph: { ...typography.body, lineHeight: 24 },
  reflexeCard: {
    backgroundColor: colors.goldSoft,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  reflexeHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  reflexeTitle: { ...typography.heading, fontSize: 16, color: colors.goldDeep, flexShrink: 1 },
  reflexeText: { ...typography.body, lineHeight: 22, color: colors.brown },
  editorSafe: { flex: 1, backgroundColor: colors.background },
  editorContent: { padding: spacing.m, paddingBottom: spacing.xl, gap: spacing.s },
  editorLabel: { ...typography.small, fontWeight: '700', marginTop: spacing.xs },
  editorHint: { ...typography.small, marginTop: -spacing.s },
  editorInput: {
    backgroundColor: colors.card,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.primarySoftest,
    paddingHorizontal: spacing.m,
    paddingVertical: 10,
    ...typography.body,
  },
  editorInputMultiline: { minHeight: 70, textAlignVertical: 'top' },
  editorParagraphs: { minHeight: 180, textAlignVertical: 'top' },
  editorImageWrapper: {
    height: 150,
    borderRadius: radius.m,
    overflow: 'hidden',
    backgroundColor: colors.primarySoftest,
  },
  editorImage: { width: '100%', height: '100%' },
  editorImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: colors.primarySoftest,
    borderRadius: radius.round,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  editorImageButtonText: { ...typography.small, color: colors.primary, fontWeight: '700' },
  editorImageRemove: { color: colors.danger },
});
