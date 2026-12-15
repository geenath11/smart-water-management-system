
import 'package:flutter/material.dart';
import 'package:smart_water_management/core/widgets/app_primary_button.dart';
import '../../../../../core/theme/app_colors.dart';
import '../widgets/notification_preview_card.dart';

class PermissionScreen extends StatelessWidget {
  const PermissionScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,

      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [

              const SizedBox(height: 80),
              const Text(
                'Stay Connected!',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 38,
                  fontWeight: FontWeight(800),
                  color: AppColors.textPrimary,
                ),
              ),
              SizedBox(height: 4,),
              const Text(
                'Never Miss an Update..',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                  color: AppColors.textPrimary,
                ),
              ),



              const Spacer(),

              // Heading
              // Notification 01 - Water alert
              const NotificationPreviewCard(
                icon: Icons.water_drop,
                iconColor: Color(0xFF3185CF),
                category: 'Water Alert',
                time: 'Now',
                title: 'Unusual Water Consumption',
                description:
                'Higher-than-normal water usage detected in the Engineering Building.',
              ),

              const SizedBox(height: 18),

// Notification 02 - System update
              const NotificationPreviewCard(
                icon: Icons.done_outline_rounded,
                iconColor: Colors.blueAccent,
                category: 'System Update',
                time: '2 min ago',
                title: 'Water Meter Connected',
                description:
                'The water meter in the Library is now reporting data successfully.',
              ),


              const SizedBox(height: 18),
              const SizedBox(height: 138),

              // Privacy information
              const Text(
                'Camera access will only be requested '
                    'when you choose to capture a photo or '
                    'scan a QR code. You can manage your '
                    'permissions anytime in device settings.',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 14,
                  height: 1.5,
                  color: AppColors.textSecondary,
                ),
              ),

              const SizedBox(height: 20,),

              // Continue button
              AppPrimaryButton(
                text: 'Continue',
                onPressed: () {
                  debugPrint('Continue pressed');
                },
              ),

              const SizedBox(height: 16),

              // Skip option
          SizedBox(
            width: double.infinity,
            height: 52,
            child: OutlinedButton(
              onPressed: () {
                debugPrint('Permission setup skipped');
              },
              style: OutlinedButton.styleFrom(
                backgroundColor: Colors.transparent,
                foregroundColor: const Color(0xFF7AC9EF),
                side: const BorderSide(
                  color: Color(0xFF7AC9EF),
                  width: 1.5,
                ),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(30),
                ),
              ),
              child: const Text(
                'Maybe later',
                style: TextStyle(
                  fontSize: 20,
                  color: Colors.black54,
                    fontWeight: FontWeight.w400 ,
                ),
              ),
            ),
          ),


              const SizedBox(height: 16),
            ],
          ),
        ),
      ),
    );
  }

  // Reusable permission information widget
  Widget _buildPermissionInfo({
    required IconData icon,
    required String title,
    required String description,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          height: 46,
          width: 46,
          decoration: BoxDecoration(
            color: const Color(0xFFE1F5FF),
            borderRadius: BorderRadius.circular(14),
              boxShadow: [
                BoxShadow(
                  color: Colors.black26,
                  blurRadius: 1.5,
                  offset: Offset(0, 2),
                ),]
          ),
          child: Icon(
            icon,
            color: const Color(0xFF238BC4),
            size: 24,
          ),
        ),

        const SizedBox(width: 14),

        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textPrimary,
                ),
              ),

              const SizedBox(height: 5),

              Text(
                description,
                style: const TextStyle(
                  fontSize: 14,
                  height: 1.5,
                  color: AppColors.textSecondary,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
