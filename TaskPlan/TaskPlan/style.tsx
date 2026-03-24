import { StyleSheet } from 'react-native';

export const colors = {
  primary: '#1693A5',
  black: '#000000',
  white: '#FFFFFF',
  beigeLight: '#D8D8C0',
  beigeVeryLight: '#F0F0D8',
  danger: '#CC3333',
  success: '#2E7D32',
  gray: '#555555',
};

export const styles = StyleSheet.create({
  // Screen backgrounds
  screenContainer: {
    flex: 1,
    backgroundColor: colors.white,
  },
  screenContainerBeige: {
    flex: 1,
    backgroundColor: colors.beigeVeryLight,
  },

  // Headers
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.beigeLight,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.black,
  },
  backButton: {
    padding: 8,
  },

  // Buttons
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDanger: {
    backgroundColor: colors.danger,
  },
  buttonSecondary: {
    backgroundColor: colors.beigeLight,
  },
  buttonSecondaryText: {
    color: colors.black,
  },

  // Main menu buttons
  menuButton: {
    backgroundColor: colors.primary,
    width: '80%',
    height: 80,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  menuButtonText: {
    color: colors.white,
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 12,
  },

  // Inputs
  input: {
    borderWidth: 1,
    borderColor: colors.beigeLight,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: colors.white,
    minHeight: 44,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.black,
    marginBottom: 6,
  },
  inputReadonly: {
    backgroundColor: colors.beigeLight,
    color: colors.gray,
  },

  // Tables
  tableContainer: {
    borderWidth: 1,
    borderColor: colors.beigeLight,
    borderRadius: 8,
    overflow: 'hidden',
    margin: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tableHeaderText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.beigeLight,
    minHeight: 44,
  },
  tableRowAlternate: {
    backgroundColor: colors.beigeVeryLight,
  },
  tableCell: {
    fontSize: 14,
    color: colors.black,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.black,
    marginBottom: 16,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },

  // Form
  formContainer: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  formSection: {
    marginTop: 24,
    marginBottom: 12,
  },
  formSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.black,
    marginBottom: 12,
  },

  // Activity card
  activityCard: {
    backgroundColor: colors.beigeVeryLight,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.beigeLight,
  },
  activityCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },

  // Chips (multi-select)
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  chip: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipText: {
    color: colors.white,
    fontSize: 14,
    marginRight: 6,
  },

  // Icon buttons
  iconButton: {
    padding: 8,
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Charts
  chartContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginVertical: 16,
  },
  chartItem: {
    alignItems: 'center',
    flex: 1,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.black,
    marginTop: 8,
    textAlign: 'center',
  },

  // Misc
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.black,
    textAlign: 'center',
    marginVertical: 40,
  },
});
