export const cmsConfig = `backend:
  name: github
  repo: calebdonegan/nagenodtwo-family-archive
  branch: main
  site_domain: www.nagenodtwo.com
  base_url: https://www.nagenodtwo.com
  auth_endpoint: api/auth

media_folder: public/uploads
public_folder: /uploads

publish_mode: editorial_workflow

collections:
  - name: posts
    label: Posts
    folder: content/posts
    create: true
    extension: mdx
    format: frontmatter
    slug: "{{year}}-{{month}}-{{day}}-{{slug}}"
    fields:
      - label: Title
        name: title
        widget: string
      - label: Date
        name: date
        widget: datetime
        date_format: YYYY-MM-DD
        time_format: false
        format: YYYY-MM-DD
      - label: Excerpt
        name: excerpt
        widget: text
        required: false
      - label: Images
        name: images
        widget: list
        required: false
        summary: "{{fields.image}}"
        field:
          label: Image
          name: image
          widget: image
      - label: Body
        name: body
        widget: markdown
        required: false
        modes:
          - raw
        default_mode: raw
`;
