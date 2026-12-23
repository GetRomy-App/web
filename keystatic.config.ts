import { config, fields, collection } from '@keystatic/core';

export default config({
	storage: { kind: 'local' },
	collections: {
		posts: collection({
			label: 'Blog Posts',
			slugField: 'title',
			path: 'content/posts/*',
			format: { contentField: 'content' },
			schema: {
				title: fields.slug({ name: { label: 'Title' } }),
				date: fields.date({ label: 'Date', validation: { isRequired: true } }),
				excerpt: fields.text({ label: 'Excerpt', multiline: true }),
				tag: fields.select({
					label: 'Tag',
					options: [
						{ label: 'Engineering', value: 'Engineering' },
						{ label: 'Research', value: 'Research' },
						{ label: 'Data Science', value: 'Data Science' },
						{ label: 'Industry', value: 'Industry' }
					],
					defaultValue: 'Engineering'
				}),
				topic: fields.select({
					label: 'Topic cluster (related posts, llms.txt)',
					options: [
						{ label: 'AI & donor intelligence', value: 'ai' },
						{ label: 'Prospect research', value: 'prospecting' },
						{ label: 'Major gifts', value: 'major-gifts' },
						{ label: 'Planned giving', value: 'planned-giving' },
						{ label: 'Stewardship', value: 'stewardship' },
						{ label: 'Retention', value: 'retention' },
						{ label: 'Next-generation donors', value: 'next-gen' },
						{ label: 'Donor data', value: 'data' },
						{ label: 'Events', value: 'events' },
						{ label: 'Boards', value: 'board' },
						{ label: 'Careers & teams', value: 'career' }
					],
					defaultValue: 'prospecting'
				}),
				seo_title: fields.text({ label: 'Search title (max 53 characters)' }),
				seo_description: fields.text({
					label: 'Search description (110–160 characters)',
					multiline: true
				}),
				keywords: fields.array(fields.text({ label: 'Keyword' }), {
					label: 'Keywords',
					itemLabel: (props) => props.value
				}),
				content: fields.markdoc({ label: 'Content' })
			}
		}),
		status: collection({
			label: 'Status updates',
			slugField: 'title',
			path: 'content/status/*',
			format: { contentField: 'content' },
			schema: {
				title: fields.slug({ name: { label: 'Title' } }),
				date: fields.datetime({ label: 'Started', validation: { isRequired: true } }),
				resolved: fields.datetime({ label: 'Resolved (leave blank if ongoing)' }),
				severity: fields.select({
					label: 'Severity',
					options: [
						{ label: 'Maintenance', value: 'maintenance' },
						{ label: 'Minor', value: 'minor' },
						{ label: 'Major', value: 'major' },
						{ label: 'Critical', value: 'critical' }
					],
					defaultValue: 'minor'
				}),
				status: fields.select({
					label: 'Status',
					options: [
						{ label: 'Investigating', value: 'investigating' },
						{ label: 'Identified', value: 'identified' },
						{ label: 'Monitoring', value: 'monitoring' },
						{ label: 'Resolved', value: 'resolved' }
					],
					defaultValue: 'investigating'
				}),
				affected: fields.array(fields.text({ label: 'Service id' }), {
					label: 'Affected services',
					itemLabel: (props) => props.value
				}),
				content: fields.markdoc({ label: 'Update' })
			}
		})
	}
});
